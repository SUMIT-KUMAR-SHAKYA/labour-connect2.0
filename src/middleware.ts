import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// ── Route groups ─────────────────────────────────────────────────────────────
const WORKER_ROUTES   = ["/worker"];
const AGENT_ROUTES    = ["/agent"];
const CUSTOMER_ROUTES = ["/profile/customer", "/profile/worker", "/customer"];
const ONBOARDING      = "/onboarding";
const LOGIN           = "/auth/login";

// ─────────────────────────────────────────────────────────────────────────────
//  SECURITY ARCHITECTURE:
//  Layer 1 → This middleware: handles routing & UX-level access control.
//  Layer 2 → Supabase RLS policies: prevent any data leakage regardless of
//            whether middleware is bypassed. NEVER remove RLS.
//
//  Role cookie (lc_user_role):
//   • Set dynamically based on the path the user is visiting (dev bypass mode)
//     OR from the Supabase profiles table (production mode).
//   • Used as a FAST CACHE for routing — NOT as source of truth for data.
//   • Even if tampered, Supabase RLS prevents data access on the wrong dashboard.
// ─────────────────────────────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Create a mutable response so we can set cookies
  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  // ── Build a server-side Supabase client that reads/writes cookies ──────────
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({ request: { headers: request.headers } });
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // ── Get the authenticated session ─────────────────────────────────────────
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // ── Determine route intent ─────────────────────────────────────────────────
  const isOnboarding    = pathname.startsWith(ONBOARDING);
  const isLoginRoute    = pathname.startsWith(LOGIN);
  const isWorkerRoute   = WORKER_ROUTES.some((r) => pathname.startsWith(r));
  const isAgentRoute    = AGENT_ROUTES.some((r) => pathname.startsWith(r));
  const isCustomerRoute = CUSTOMER_ROUTES.some((r) => pathname.startsWith(r));
  const isProtected     = isWorkerRoute || isAgentRoute || isCustomerRoute || isOnboarding;

  // ── URL-based role: derive role from path the user is explicitly visiting ──
  const urlRole: "worker" | "agent" | "customer" =
    isAgentRoute ? "agent" :
    isCustomerRoute ? "customer" :
    "worker";

  // ── DEV BYPASS: Allow dev test cookie to pass through ─────────────────────
  const devBypass    = request.cookies.get("sb-dev-bypass")?.value;
  const devAccessTok = request.cookies.get("sb-access-token")?.value;

  if (devBypass === "dev-test-token" || devAccessTok === "dev-test-token") {
    // KEY CHANGE: Always stamp the role cookie based on the URL path being visited.
    // This allows free switching between /worker/*, /agent/*, and /customer/*.
    response.cookies.set("lc_user_role", urlRole, {
      httpOnly: false,
      sameSite: "lax",
      maxAge: 86400,
      path: "/",
    });

    // Redirect away from login if dev bypass is active.
    // Respect any ?next= param so "Join as a Worker" still works.
    if (isLoginRoute) {
      const nextParam = request.nextUrl.searchParams.get("next");
      const roleParam = request.nextUrl.searchParams.get("role");

      const destination =
        nextParam ||
        (roleParam === "agent"    ? "/agent/dashboard" :
         roleParam === "customer" ? "/customer/dashboard" :
         roleParam === "worker"   ? "/worker/dashboard" :
         "/customer/dashboard");

      return NextResponse.redirect(new URL(destination, request.url));
    }

    return response;
  }

  // ── RULE 1: No session + protected route → login ──────────────────────────
  if (!session && isProtected) {
    const loginUrl = new URL(LOGIN, request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── RULE 2: Session exists — determine role ────────────────────────────────
  if (session) {
    // Fast path: read from role cache cookie
    let role = request.cookies.get("lc_user_role")?.value as
      | "customer" | "worker" | "agent"
      | null | undefined;

    // Slow path: role cookie is missing/expired → hit DB
    if (!role) {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!error && profile?.role) {
        role = profile.role as "customer" | "worker" | "agent";

        // Refresh the role cookie
        response.cookies.set("lc_user_role", role, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          maxAge: 60 * 5, // 5 min TTL
          path: "/",
        });
      }
    }

    // ── RULE 3: Authenticated but no role → force onboarding ────────────────
    if (!role) {
      if (!isOnboarding) {
        return NextResponse.redirect(new URL(ONBOARDING, request.url));
      }
      return response;
    }

    // ── RULE 4: Authenticated — update role cookie to match URL path ─────────
    // This enables free portal switching: if user navigates to /agent/dashboard
    // their role cookie is updated to "agent" in the response so they can access it.
    if (isProtected && !isOnboarding) {
      response.cookies.set("lc_user_role", urlRole, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 5,
        path: "/",
      });
    }

    // ── RULE 5: Authenticated + role → redirect away from login/onboarding ───
    if (isLoginRoute || isOnboarding) {
      const destination =
        role === "worker" ? "/worker/dashboard" :
        role === "agent"  ? "/agent/dashboard" :
        "/customer/dashboard";
      return NextResponse.redirect(new URL(destination, request.url));
    }
  }

  // ── Pass-through ──────────────────────────────────────────────────────────
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.png|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

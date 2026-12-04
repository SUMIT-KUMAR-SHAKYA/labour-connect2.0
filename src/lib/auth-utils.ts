/**
 * Shared full-logout helper.
 * Clears all auth cookies and localStorage, then navigates to /auth/login.
 * Call this from any dashboard's Logout button.
 */
export function fullLogout() {
  // Clear auth cookies
  const cookiesToClear = [
    "sb-dev-bypass",
    "sb-access-token",
    "sb-refresh-token",
    "lc_user_role",
  ];
  cookiesToClear.forEach((name) => {
    document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
  });

  // Clear localStorage keys related to auth & profile
  const localStorageKeys = [
    "dev_user_logged_in",
    "mockWorker",
    "worker_profile",
    "user_bookings",
    "supabase.auth.token",
  ];
  localStorageKeys.forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  });

  window.location.href = "/auth/login";
}

/**
 * Switch the active portal without full logout.
 * Updates the role cookie (client-side, non-HttpOnly dev cookie)
 * and navigates to the target dashboard.
 */
export function switchPortal(role: "worker" | "agent" | "customer") {
  document.cookie = `lc_user_role=${role}; path=/; max-age=86400; SameSite=Lax`;
  const dest =
    role === "worker"   ? "/worker/dashboard" :
    role === "agent"    ? "/agent/dashboard" :
    "/customer/dashboard";
  window.location.href = dest;
}

"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Briefcase,
  KeyRound,
  Eye,
  EyeOff,
  UserCog,
  ServerCog
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { DEV_TEST_ACCOUNTS } from "@/lib/mockData";

type LoginTab = "user" | "agent" | "staff";

function LoginForm() {
  const [tab, setTab] = useState<LoginTab>("user");

  // ── User (Worker/Customer) OTP flow ──
  const [step, setStep] = useState<1 | 2>(1);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");

  // ── Agent PIN flow ──
  const [agentId, setAgentId] = useState("");
  const [agentPin, setAgentPin] = useState("");
  const [showPin, setShowPin] = useState(false);

  // ── Staff (Admin/Support) flow ──
  const [staffId, setStaffId] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [showStaffPassword, setShowStaffPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const roleParam = searchParams.get("role");

  // Auto-select tab if role param says so
  const [_tabInit] = useState(() => {
    if (roleParam === "agent") setTab("agent");
    if (roleParam === "staff") setTab("staff");
    return null;
  });






  // ─── Agent / Staff bypass helper (used by non-user tabs only) ──────────────
  const bypassLogin = (route: string, role: string, userId: string = "") => {
    document.cookie = `sb-dev-bypass=dev-test-token; path=/; max-age=86400`;
    document.cookie = `sb-access-token=dev-test-token; path=/; max-age=86400`;
    document.cookie = `sb-refresh-token=dev-test-token; path=/; max-age=86400`;
    localStorage.setItem("dev_user_logged_in", "true");
    localStorage.setItem("dev_user_role", role);
    if (userId) {
      localStorage.setItem("currentUser", JSON.stringify({ id: userId, role }));
    }
    setTimeout(() => {
      window.location.href = nextParam || route;
    }, 600);
  };

  // ─── Agent PIN Login ────────────────────────────────────────────────────────

  const handleAgentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!agentId) {
      setError("Please enter your Agent ID.");
      return;
    }
    if (!agentPin) {
      setError("Please enter your Secure PIN.");
      return;
    }

    setLoading(true);

    if ((agentId === "AGENT001" || agentId === "AGENT002") && agentPin === "1234") {
      bypassLogin("/agent/dashboard", "agent", agentId);
      return;
    }

    setLoading(false);
    setError("Invalid Agent ID or PIN. Please try again.");
  };

  // ─── Staff Login ────────────────────────────────────────────────────────
  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!staffId) {
      setError("Please enter your Staff ID.");
      return;
    }
    if (!staffPassword) {
      setError("Please enter your Password.");
      return;
    }

    setLoading(true);

    if (staffId === "ADMIN_ROOT" && staffPassword === "admin123") {
      bypassLogin("/admin/dashboard", "admin", staffId);
      return;
    }
    
    if (["SUPPORT01", "SUPPORT02", "SUPPORT03"].includes(staffId) && staffPassword === "pass123") {
      bypassLogin("/support/dashboard", "support", staffId);
      return;
    }

    setLoading(false);
    setError("Invalid Staff ID or Password. Please try again.");
  };

  // ─── Demo Mode Constants ────────────────────────────────────────────────────
  const DEMO_OTP = "123456";
  const DEMO_PASSWORD = "DemoPassword123!";

  // ─── User OTP: Send (Demo Mode — no SMS API needed) ─────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanedMobile = mobile.replace(/\D/g, "");
    if (cleanedMobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Demo mode: immediately move to OTP step for ANY number
    setStep(2);
  };

  // ─── User OTP: Verify (Shadow Email Auth) ───────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otp !== DEMO_OTP) {
      setError("Invalid OTP. Hint: use 123456 in Demo Mode.");
      return;
    }

    setLoading(true);

    const cleanDigits = mobile.replace(/\D/g, "");
    const shadowEmail = `${cleanDigits}@labourconnect.demo`;

    try {
      // Step 1: Try signing in with shadow email
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: shadowEmail,
        password: DEMO_PASSWORD,
      });

      if (!signInError && signInData?.user) {
        // ✅ Existing user — signed in
        localStorage.setItem(
          "currentUser",
          JSON.stringify({ id: signInData.user.id, role: roleParam === "worker" ? "worker" : "customer", phone: cleanDigits })
        );
        window.location.href = nextParam || (roleParam === "worker" ? "/worker/dashboard" : "/customer/dashboard");
        return;
      }

      // Step 2: Sign-in failed → new user, auto register
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: shadowEmail,
        password: DEMO_PASSWORD,
        options: {
          data: { phone: cleanDigits },
        },
      });

      if (signUpError) throw signUpError;

      if (signUpData?.user) {
        localStorage.setItem(
          "currentUser",
          JSON.stringify({ id: signUpData.user.id, role: roleParam === "worker" ? "worker" : "customer", phone: cleanDigits })
        );
        window.location.href = nextParam || (roleParam === "worker" ? "/onboarding" : "/customer/dashboard");
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center p-6 transition-colors duration-500 ${
        tab === "user" ? "bg-white" : "bg-slate-950"
      }`}
    >
      {/* ── Brand ── */}
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm transition-transform group-hover:scale-105 ${
            tab !== "user" ? "bg-blue-600 text-white" : "bg-slate-900 text-white"
          }`}
        >
          LC
        </div>
        <span
          className={`font-extrabold text-2xl tracking-tight ${
            tab !== "user" ? "text-white" : "text-slate-900"
          }`}
        >
          Labour<span className="text-blue-500">Connect</span>
        </span>
      </Link>

      {/* ── Role Tabs ── */}
      <div
        className={`flex rounded-full p-1 mb-6 w-full max-w-lg ${
          tab !== "user" ? "bg-slate-800" : "bg-slate-100"
        }`}
      >
        <button
          onClick={() => { setTab("user"); setError(null); }}
          className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
            tab === "user"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          User Portal
        </button>
        <button
          onClick={() => { setTab("agent"); setError(null); }}
          className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
            tab === "agent"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Briefcase size={13} />
          Agent
        </button>
        <button
          onClick={() => { setTab("staff"); setError(null); }}
          className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 ${
            tab === "staff"
              ? "bg-teal-600 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <ServerCog size={13} />
          Staff
        </button>
      </div>

      {/* ── Agent Login Card ── */}
      {tab === "agent" && (
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-[32px] p-8 sm:p-10 shadow-[0_8px_60px_-12px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 duration-300">
          {error && (
            <div className="mb-6 flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-2xl px-4 py-3 text-red-400 text-sm font-medium animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 text-center items-center mb-8">
            <div className="relative w-16 h-16 rounded-2xl bg-blue-950 border border-blue-800 flex items-center justify-center mb-2 shadow-[0_0_24px_rgba(59,130,246,0.3)]">
              <UserCog size={28} className="text-blue-400" />
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                <ShieldCheck size={11} className="text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Agent Access</h1>
            <p className="text-slate-400 text-sm max-w-xs">Restricted to authorized LabourConnect Agents.</p>
          </div>

          <form onSubmit={handleAgentLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-slate-300 text-sm font-semibold">Agent ID</label>
              <input
                type="text"
                value={agentId}
                onChange={(e) => { setAgentId(e.target.value.toUpperCase()); setError(null); }}
                placeholder="e.g. AGENT001"
                className="w-full bg-slate-800 border border-slate-600 rounded-2xl py-3.5 px-4 text-white font-semibold placeholder:font-normal placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all uppercase"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-300 text-sm font-semibold">Secure PIN</label>
              <div className="relative flex items-center">
                <input
                  type={showPin ? "text" : "password"}
                  value={agentPin}
                  onChange={(e) => { setAgentPin(e.target.value); setError(null); }}
                  placeholder="Enter your PIN"
                  className="w-full bg-slate-800 border border-slate-600 rounded-2xl py-3.5 px-4 pr-12 text-white font-semibold placeholder:font-normal placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  className="absolute right-4 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!agentId || !agentPin || loading}
              className="mt-2 flex items-center justify-center gap-2 w-full py-4 rounded-full bg-blue-600 text-white text-sm font-bold hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-900/40"
            >
              {loading ? (
                <><span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /><span>Authenticating...</span></>
              ) : (
                <>Access Portal <ArrowRight size={16} strokeWidth={2.5} /></>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ── Staff Login Card ── */}
      {tab === "staff" && (
        <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-[32px] p-8 sm:p-10 shadow-[0_8px_60px_-12px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 duration-300">
          {error && (
            <div className="mb-6 flex items-center gap-2.5 bg-red-950 border border-red-800 rounded-2xl px-4 py-3 text-red-400 text-sm font-medium animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-2 text-center items-center mb-8">
            <div className="relative w-16 h-16 rounded-2xl bg-teal-950 border border-teal-800 flex items-center justify-center mb-2 shadow-[0_0_24px_rgba(20,184,166,0.3)]">
              <ServerCog size={28} className="text-teal-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Staff Login</h1>
            <p className="text-slate-400 text-sm max-w-xs">Master Admin & Support Team Portal</p>
          </div>

          <form onSubmit={handleStaffLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-slate-300 text-sm font-semibold">Staff ID</label>
              <input
                type="text"
                value={staffId}
                onChange={(e) => { setStaffId(e.target.value.toUpperCase()); setError(null); }}
                placeholder="e.g. ADMIN_ROOT or SUPPORT01"
                className="w-full bg-slate-800 border border-slate-600 rounded-2xl py-3.5 px-4 text-white font-semibold placeholder:font-normal placeholder:text-slate-600 focus:outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all uppercase"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-300 text-sm font-semibold">Password</label>
              <div className="relative flex items-center">
                <input
                  type={showStaffPassword ? "text" : "password"}
                  value={staffPassword}
                  onChange={(e) => { setStaffPassword(e.target.value); setError(null); }}
                  placeholder="Enter your password"
                  className="w-full bg-slate-800 border border-slate-600 rounded-2xl py-3.5 px-4 pr-12 text-white font-semibold placeholder:font-normal placeholder:text-slate-600 focus:outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowStaffPassword((v) => !v)}
                  className="absolute right-4 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showStaffPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!staffId || !staffPassword || loading}
              className="mt-2 flex items-center justify-center gap-2 w-full py-4 rounded-full bg-teal-600 text-white text-sm font-bold hover:bg-teal-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-teal-900/40"
            >
              {loading ? (
                <><span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /><span>Authenticating...</span></>
              ) : (
                <>Secure Login <ArrowRight size={16} strokeWidth={2.5} /></>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ── User (Worker / Customer) OTP Card ── */}
      {tab === "user" && (
        <div className="w-full max-w-md bg-white border border-slate-100 rounded-[32px] p-8 sm:p-10 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.08)] animate-in fade-in zoom-in-95 duration-300">
          {error && (
            <div className="mb-6 flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-2xl px-4 py-3 text-red-600 text-sm font-medium animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 ? (
            <div className="flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="flex flex-col gap-2 text-center items-center mb-2">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-2">
                  <Smartphone size={24} className="text-blue-600" strokeWidth={2} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome Back</h1>
                <p className="text-slate-500 text-sm">Enter your mobile number to securely login or create a new account.</p>
              </div>

              <form onSubmit={handleSendOtp} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-slate-700 text-sm font-semibold">Mobile Number</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 text-slate-400 font-semibold text-base">+91</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => { setMobile(e.target.value.replace(/\D/g, "")); setError(null); }}
                      placeholder="Enter 10-digit number"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pl-14 pr-4 text-slate-900 font-semibold placeholder:font-normal focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={mobile.length !== 10 || loading}
                  className="mt-2 flex items-center justify-center gap-2 w-full py-4 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  {loading ? (
                    <><span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /><span>Sending OTP...</span></>
                  ) : (
                    <>Send OTP <ArrowRight size={16} strokeWidth={2.5} /></>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col gap-2 text-center items-center mb-2">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-2">
                  <ShieldCheck size={24} className="text-emerald-600" strokeWidth={2} />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Verify OTP</h1>
                <p className="text-slate-500 text-sm">Enter the code for <span className="font-semibold text-slate-800">+91 {mobile}</span></p>
              </div>

              {/* Demo Mode Hint Banner */}
              <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                <KeyRound size={18} className="text-amber-500 shrink-0" />
                <div>
                  <p className="text-amber-800 text-xs font-bold uppercase tracking-wide">Demo Mode</p>
                  <p className="text-amber-700 text-sm font-semibold">Use OTP: <span className="font-black text-amber-900 tracking-widest">123456</span></p>
                </div>
              </div>

              <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-slate-700 text-sm font-semibold text-center">Enter 6-digit code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setError(null); }}
                    placeholder="------"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 text-center text-slate-900 font-bold text-xl tracking-[0.5em] focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={otp.length !== 6 || loading}
                  className="mt-2 flex items-center justify-center gap-2 w-full py-4 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  {loading ? (
                    <><span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /><span>Verifying OTP...</span></>
                  ) : (
                    <>Verify &amp; Login <CheckCircle2 size={16} strokeWidth={2.5} /></>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(1); setOtp(""); setError(null); }}
                  className="text-slate-400 hover:text-slate-700 text-xs font-semibold text-center transition-colors"
                >
                  Entered wrong number? Go back
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      <p className={`mt-8 text-xs ${tab !== "user" ? "text-slate-600" : "text-slate-400"}`}>
        By logging in, you agree to our Terms of Service &amp; Privacy Policy.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
          <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

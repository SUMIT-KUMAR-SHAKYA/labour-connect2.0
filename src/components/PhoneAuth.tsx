"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

// ── Demo Mode Constants ───────────────────────────────────────────────────────
const DEMO_OTP = "123456";
const DEMO_PASSWORD = "DemoPassword123!";

export default function PhoneAuth() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // ── Step 1: Any 10-digit number instantly advances to OTP step ────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }
    // Demo mode: no SMS API call needed
    setStep("otp");
  };

  // ── Step 2: Shadow Email Auth (signIn → signUp fallback) ─────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (otp !== DEMO_OTP) {
      toast.error("Invalid OTP. Demo Mode OTP is 123456");
      return;
    }

    setLoading(true);
    const cleaned = phone.replace(/\D/g, "");
    const shadowEmail = `${cleaned}@labourconnect.demo`;

    try {
      // Attempt sign-in first (returning user)
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: shadowEmail,
          password: DEMO_PASSWORD,
        });

      if (!signInError && signInData?.user) {
        // ✅ Existing user authenticated
        localStorage.setItem(
          "currentUser",
          JSON.stringify({ id: signInData.user.id, role: "customer", phone: cleaned })
        );
        toast.success("Welcome back! Logged in successfully.");
        router.push("/customer/dashboard");
        return;
      }

      // Sign-in failed → new user, auto-register
      const { data: signUpData, error: signUpError } =
        await supabase.auth.signUp({
          email: shadowEmail,
          password: DEMO_PASSWORD,
          options: {
            data: { phone: cleaned },
          },
        });

      if (signUpError) throw signUpError;

      if (signUpData?.user) {
        // Persist user record to users table (best-effort)
        await supabase
          .from("users")
          .upsert(
            { id: signUpData.user.id, phone: cleaned },
            { onConflict: "id" }
          );

        localStorage.setItem(
          "currentUser",
          JSON.stringify({ id: signUpData.user.id, role: "customer", phone: cleaned })
        );
        toast.success("Account created & logged in!");
        router.push("/customer/dashboard");
      }
    } catch (error: any) {
      toast.error(error.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">
        {step === "phone" ? "Login with Phone" : "Enter OTP"}
      </h2>

      {step === "phone" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Phone Number
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-slate-500 sm:text-sm font-medium">
                +91
              </span>
              <input
                type="tel"
                value={phone.replace("+91", "")}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                maxLength={10}
                className="flex-1 block w-full rounded-none rounded-r-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold py-3 px-4 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          {/* Demo Mode Hint */}
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <KeyRound size={16} className="text-amber-500 shrink-0" />
            <div>
              <p className="text-amber-800 text-xs font-bold uppercase tracking-wide">Demo Mode</p>
              <p className="text-amber-700 text-sm font-semibold">
                Use OTP: <span className="font-black text-amber-900 tracking-widest">123456</span>
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              6-Digit OTP
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              maxLength={6}
              className="block w-full rounded-xl border border-slate-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent sm:text-sm text-center tracking-widest font-mono text-lg"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 text-white font-bold py-3 px-4 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify & Login"}
          </button>
          <button
            type="button"
            onClick={() => { setStep("phone"); setOtp(""); }}
            className="w-full text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mt-2"
          >
            Back to Phone Input
          </button>
        </form>
      )}
    </div>
  );
}



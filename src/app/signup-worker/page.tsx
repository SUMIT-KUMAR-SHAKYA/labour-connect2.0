"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Phone, CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function WorkerSignup() {
    const router = useRouter();
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setStep(2);
            toast.success("OTP sent to " + phone);
        }, 1500);
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/auth/worker-signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, otp })
            });
            const json = await res.json();

            if (json.success) {
                toast.success("Registration successful!");
                localStorage.setItem("lc_worker", JSON.stringify(json.data));
                router.push("/profile/worker");
            } else {
                toast.error(json.error || "Failed to register");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight text-center mb-6">Worker Registration</h1>
                
                {step === 1 ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                required
                                type="tel"
                                placeholder="Phone Number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                            />
                        </div>
                        <button type="submit" disabled={loading || phone.length < 5} className="w-full py-4 rounded-2xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2">
                            {loading ? <Loader2 size={16} className="animate-spin" /> : "Send OTP"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerify} className="space-y-4">
                        <div className="relative">
                            <CheckCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                required
                                type="text"
                                placeholder="Enter OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500"
                            />
                        </div>
                        <button type="submit" disabled={loading || otp.length < 4} className="w-full py-4 rounded-2xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2">
                            {loading ? <Loader2 size={16} className="animate-spin" /> : "Verify & Register"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

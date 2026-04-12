"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Lock, Phone, ArrowRight, Loader2, User as UserIcon } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(false);
    
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone })
            });
            const json = await res.json();

            if (json.success) {
                toast.success(`Welcome back, ${json.data.name}!`);
                if (json.role === "worker") {
                    localStorage.setItem("lc_worker", JSON.stringify(json.data));
                    router.push("/profile/worker");
                } else {
                    localStorage.setItem("lc_customer", JSON.stringify(json.data));
                    router.push("/");
                }
            } else {
                toast.error(json.error || "Authentication failed");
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
                <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
                        <Lock size={32} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Welcome Back</h1>
                    <p className="text-sm font-semibold text-slate-500 mt-2">Enter your phone number to login to LabourConnect.</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            required
                            type="tel"
                            placeholder="Phone Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={loading || !phone}
                        className="w-full py-4 rounded-2xl bg-blue-600 text-white text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100 hover:scale-[1.02] active:scale-95"
                    >
                        {loading && <Loader2 size={16} className="animate-spin" />}
                        {loading ? "Authenticating..." : "Login Securely"} 
                        {!loading && <ArrowRight size={16} />}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-slate-100 pt-6">
                    <p className="text-sm font-bold text-slate-500 flex flex-col gap-2">
                        <span>New to LabourConnect?</span>
                        <Link href="/signup" className="text-blue-600 hover:text-blue-700 transition-colors uppercase text-xs tracking-widest flex justify-center items-center gap-1"><UserIcon size={14}/> Create an Account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

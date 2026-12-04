"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { User, Phone, Mail, ArrowRight, Loader2, ShieldCheck, Briefcase } from "lucide-react";
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    // Role selection could be implied, but let's default to Customer for normal "MUST register" path.
    // If worker wants to register, we'll give an option.
    const [role, setRole] = useState<"customer" | "worker">("customer");
    const [loading, setLoading] = useState(false);
    
    // For worker registration
    const [workerCategory, setWorkerCategory] = useState("Electrician");
    const workerCategories = ["Electrician", "Plumber", "Carpenter", "Painter", "Cleaner", "Mason", "Welder", "AC Technician"];

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const endpoint = role === "worker" ? "/api/worker" : "/api/customer";
            const payload = role === "worker" 
                ? { name, email, phone, role: workerCategory, isAvailable: true, price: 500, state: "MH", city: "Nagpur" } 
                : { name, email, phone };

            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const json = await res.json();

            if (json.success || res.ok) { // Allow for some loose API responses
                toast.success(`Account created safely!`);
                const userData = json.data || payload; // fallback
                if (role === "worker") {
                    localStorage.setItem("lc_worker", JSON.stringify(userData));
                    router.push("/profile/worker");
                } else {
                    localStorage.setItem("lc_customer", JSON.stringify(userData));
                    router.push("/");
                }
            } else {
                toast.error(json.error || "Signup failed");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 bg-slate-100 text-blue-950 font-semibold rounded-full flex items-center justify-center mb-4 shadow-inner">
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create Account</h1>
                    <p className="text-sm font-semibold text-slate-500 mt-2">Join LabourConnect to get started.</p>
                </div>
                
                {/* Role Switcher */}
                <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
                    <button 
                        type="button"
                        onClick={() => setRole("customer")}
                        className={`flex-1 py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${role === "customer" ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Customer
                    </button>
                    <button 
                        type="button"
                        onClick={() => setRole("worker")}
                        className={`flex-1 py-2 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all ${role === "worker" ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Worker
                    </button>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            required
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                    </div>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            required
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                    </div>
                    <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            required
                            type="tel"
                            placeholder="Phone Number (Important)"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm"
                        />
                    </div>
                    
                    {role === "worker" && (
                        <div className="relative">
                            <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <select 
                                value={workerCategory}
                                onChange={(e) => setWorkerCategory(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-500 focus:bg-white transition-all shadow-sm appearance-none"
                            >
                                {workerCategories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 mt-2 rounded-2xl bg-blue-950 text-white text-xs font-black uppercase tracking-widest hover:bg-slate-900 transition-colors shadow-lg shadow-blue-950/30 flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100 hover:scale-[1.02] active:scale-95"
                    >
                        {loading && <Loader2 size={16} className="animate-spin" />}
                        {loading ? "Creating..." : "Sign Up Securely"} 
                        {!loading && <ArrowRight size={16} />}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-slate-100 pt-6">
                    <p className="text-sm font-bold text-slate-500 flex flex-col gap-2">
                        <span>Already registered?</span>
                        <Link href="/auth/login" className="text-blue-950 font-semibold hover:text-slate-900 transition-colors uppercase text-xs tracking-widest">Login to Account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}



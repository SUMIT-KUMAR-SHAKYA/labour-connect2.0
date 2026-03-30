"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Shield, Eye, EyeOff, AlertCircle } from "lucide-react";

const ADMIN_PIN = "1234";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [authenticated, setAuthenticated] = useState(false);
    const [pin, setPin] = useState("");
    const [error, setError] = useState("");
    const [showPin, setShowPin] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [shake, setShake] = useState(false);

    useEffect(() => {
        setMounted(true);
        if (sessionStorage.getItem("lc_admin_auth") === "true") {
            setAuthenticated(true);
        }
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (pin === ADMIN_PIN) {
            sessionStorage.setItem("lc_admin_auth", "true");
            setAuthenticated(true);
            setError("");
        } else {
            setError("Incorrect PIN. Access denied.");
            setShake(true);
            setPin("");
            setTimeout(() => setShake(false), 600);
        }
    };

    if (!mounted) return <div className="min-h-screen bg-[#020617]" />;
    if (authenticated) return <>{children}</>;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{ background: "linear-gradient(135deg, #020617 0%, #0f172a 50%, #020617 100%)" }}
        >
            {/* Ambient glows */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
                    style={{ background: "radial-gradient(circle, #14b8a6, transparent)" }} />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
                    style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-sm relative"
            >
                <motion.div
                    animate={shake ? { x: [-8, 8, -8, 8, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="rounded-2xl overflow-hidden"
                    style={{
                        background: "rgba(15, 23, 42, 0.9)",
                        border: "1px solid rgba(20, 184, 166, 0.2)",
                        boxShadow: "0 0 60px rgba(20,184,166,0.1), 0 30px 60px rgba(0,0,0,0.7)",
                        backdropFilter: "blur(20px)",
                    }}
                >
                    {/* Top shimmer bar */}
                    <div className="h-1 w-full" style={{
                        background: "linear-gradient(90deg, #0d9488, #3b82f6, #0d9488)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer-slide 2s linear infinite",
                    }} />

                    <div className="p-8">
                        {/* Logo */}
                        <div className="flex flex-col items-center mb-8">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                                style={{
                                    background: "linear-gradient(135deg, #0d9488, #1d4ed8)",
                                    boxShadow: "0 0 30px rgba(20,184,166,0.4)",
                                }}>
                                <Shield className="text-white" size={28} />
                            </div>
                            <h1 className="text-2xl font-black text-white tracking-tight">Admin Portal</h1>
                            <p className="text-slate-400 text-sm mt-1">LabourConnect Management</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-xs text-slate-400 uppercase tracking-widest font-medium block mb-2">
                                    Admin PIN
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-400/60" size={16} />
                                    <input
                                        type={showPin ? "text" : "password"}
                                        value={pin}
                                        onChange={(e) => { setPin(e.target.value); setError(""); }}
                                        placeholder="Enter 4-digit PIN"
                                        maxLength={6}
                                        autoFocus
                                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3.5 text-white text-center text-lg font-bold tracking-[0.3em] outline-none focus:border-teal-500/60 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPin(!showPin)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2.5"
                                    >
                                        <AlertCircle size={14} className="shrink-0" />
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <motion.button
                                type="submit"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                className="w-full py-3.5 rounded-xl text-white font-bold text-sm mt-2"
                                style={{
                                    background: "linear-gradient(135deg, #0d9488, #1d4ed8)",
                                    boxShadow: "0 0 20px rgba(20,184,166,0.3)",
                                }}
                            >
                                Authenticate
                            </motion.button>
                        </form>

                        <p className="text-center text-slate-600 text-xs mt-6">
                            Authorized personnel only · LabourConnect © 2025
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}

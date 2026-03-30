"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, KeyRound, LogIn, ShieldAlert } from "lucide-react";

// Pre-registered agents (in a real app, these would come from a DB)
export const REGISTERED_AGENTS: Record<string, { name: string; password: string }> = {
    "AGENT001": { name: "Ravi Sharma", password: "ravi123" },
    "AGENT002": { name: "Nisha Gupta", password: "nisha456" },
    "AGENT003": { name: "Amit Patel", password: "amit789" },
};

interface AgentLoginProps {
    isOpen: boolean;
    onClose: () => void;
    onLogin: (agentId: string, agentName: string) => void;
}

export default function AgentLogin({ isOpen, onClose, onLogin }: AgentLoginProps) {
    const [agentId, setAgentId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        const agent = REGISTERED_AGENTS[agentId.toUpperCase()];
        if (!agent) { setError("Agent ID not found."); return; }
        if (agent.password !== password) { setError("Incorrect password."); return; }
        setLoading(true);
        setTimeout(() => {
            onLogin(agentId.toUpperCase(), agent.name);
            setAgentId(""); setPassword(""); setLoading(false);
            onClose();
        }, 600);
    };

    const handleClose = () => { if (!loading) { setAgentId(""); setPassword(""); setError(""); onClose(); } };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4"
                    style={{ backdropFilter: "blur(14px)", background: "rgba(2,6,23,0.9)" }}
                    onClick={handleClose}
                >
                    <motion.div
                        initial={{ scale: 0.85, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 280, damping: 26 }}
                        className="relative w-full max-w-sm rounded-2xl overflow-hidden"
                        style={{
                            background: "linear-gradient(135deg, rgba(15,23,42,0.98), rgba(2,6,23,1))",
                            border: "1px solid rgba(245,158,11,0.3)",
                            boxShadow: "0 0 60px rgba(245,158,11,0.15), 0 25px 50px rgba(0,0,0,0.8)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg,#f59e0b,#ef4444,#f59e0b)", backgroundSize: "200% auto", animation: "shimmer 3s linear infinite" }} />

                        <button onClick={handleClose} className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all" aria-label="Close">
                            <X size={16} />
                        </button>

                        <div className="p-7">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", boxShadow: "0 0 20px rgba(245,158,11,0.4)" }}>
                                    <ShieldAlert className="text-white" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-white">Agent Login</h2>
                                    <p className="text-slate-400 text-xs mt-0.5">Enter your Agent ID to register workers</p>
                                </div>
                            </div>

                            <form onSubmit={handleLogin} className="flex flex-col gap-4">
                                <div>
                                    <label className="text-sm text-slate-300 font-medium block mb-2">Agent ID</label>
                                    <div className="relative">
                                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400/70" size={16} />
                                        <input
                                            type="text"
                                            value={agentId}
                                            onChange={(e) => setAgentId(e.target.value)}
                                            placeholder="e.g. AGENT001"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-10 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-amber-500/60 transition-all uppercase"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-slate-300 font-medium block mb-2">Password</label>
                                    <div className="relative">
                                        <LogIn className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-400/70" size={16} />
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Enter password"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-10 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-amber-500/60 transition-all"
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                                        ⚠ {error}
                                    </motion.p>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-70 transition-all"
                                    style={{ background: "linear-gradient(90deg,#f59e0b,#ef4444,#f59e0b)", backgroundSize: "200% auto", animation: "shimmer 3s linear infinite", boxShadow: "0 0 20px rgba(245,158,11,0.3)" }}
                                >
                                    {loading ? "Logging in..." : <><LogIn size={16} /> Login as Agent</>}
                                </motion.button>

                                <p className="text-slate-600 text-xs text-center">
                                    Agent IDs: AGENT001 / AGENT002 / AGENT003
                                </p>
                            </form>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

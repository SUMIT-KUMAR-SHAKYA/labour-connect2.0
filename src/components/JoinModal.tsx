"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Wrench, Phone, CheckCircle, Zap } from "lucide-react";
import { Worker } from "./WorkerMarquee";
// niche wali line check karna ki aapki supabaseClient file isi path par hai ya nahi

import { supabase } from "../supabaseClient";
interface JoinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRegister: (worker: Worker) => void;
    darkMode: boolean;
    agentId?: string;
    agentName?: string;
}

const SKILLS = [
    "Electrician", "Plumber", "Carpenter", "Painter",
    "Mason", "Welder", "AC Technician", "House Cleaner",
    "Security Guard", "Cook / Chef", "Driver", "Gardener",
    "Delivery Worker", "Other",
];

export default function JoinModal({
    isOpen,
    onClose,
    onRegister,
    darkMode,
    agentId,
    agentName,
}: JoinModalProps) {
    const [name, setName] = useState("");
    const [skill, setSkill] = useState("");
    const [customSkill, setCustomSkill] = useState("");
    const [phone, setPhone] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const reset = () => {
        setName(""); setSkill(""); setCustomSkill(""); setPhone("");
        setSubmitted(false);
    };

    const handleClose = () => { if (!loading) { reset(); onClose(); } };

    // --- YE HAI ASLI UPDATE ---
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const finalSkill = skill === "Other" ? customSkill : skill;
        if (!name.trim() || !finalSkill.trim()) return;

        setLoading(true);

        try {
            // 1. Supabase mein data bhej rahe hain
            const { error } = await supabase
                .from('workers')
                .insert([
                    {
                        name: name.trim(),
                        category: finalSkill.trim(),
                        phone: phone.trim() || null,
                        rating: Number((4.5 + Math.random() * 0.4).toFixed(1)),
                        location: "India", // Default location
                        agent_id: agentId || null,
                        agent_name: agentName || null,
                    }
                ]);

            if (error) throw error;

            // 2. Local Marquee ko update karne ke liye (Taki turant dikhe)
            const newWorker: Worker = {
                id: Date.now(),
                name: name.trim(),
                role: finalSkill.trim(),
                rating: 4.5 + Math.random() * 0.4,
                reviews: Math.floor(Math.random() * 20) + 1,
                tag: agentId ? "🤝 Agent Add" : "🆕 New",
                phone: phone.trim() || undefined,
                agentId: agentId || undefined,
                agentName: agentName || undefined,
                timestamp: new Date().toISOString(),
            };

            onRegister(newWorker);
            setSubmitted(true);

            // 3. 2 second baad modal band
            setTimeout(() => { reset(); onClose(); }, 2000);

        } catch (err: any) {
            console.error("Error saving to Supabase:", err.message);
            alert("Database error: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    style={{ backdropFilter: "blur(12px)", background: "rgba(2, 6, 23, 0.85)" }}
                    onClick={handleClose}
                >
                    <motion.div
                        key="modal-box"
                        initial={{ scale: 0.85, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        className="relative w-full max-w-md rounded-2xl overflow-hidden"
                        style={{
                            background: "linear-gradient(135deg, rgba(15,23,42,0.97), rgba(2,6,23,0.99))",
                            border: "1px solid rgba(20,184,166,0.25)",
                            boxShadow: "0 0 60px rgba(59,130,246,0.2), 0 25px 50px rgba(0,0,0,0.7)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="h-1 w-full btn-shimmer" />

                        <button
                            onClick={handleClose}
                            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
                            aria-label="Close"
                        >
                            <X size={16} />
                        </button>

                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div
                                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                                    style={{ background: "linear-gradient(135deg,#1d4ed8,#0d9488)", boxShadow: "0 0 20px rgba(59,130,246,0.4)" }}
                                >
                                    <Zap className="text-white" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-white">Join as a Worker</h2>
                                    <p className="text-slate-400 text-xs mt-0.5">
                                        {agentId ? `Registering via Agent: ${agentName ?? agentId}` : "Register and start getting hired today"}
                                    </p>
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                {submitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.8, opacity: 0 }}
                                        className="flex flex-col items-center gap-4 py-8"
                                    >
                                        <CheckCircle className="text-teal-400" size={56} />
                                        <div className="text-center">
                                            <p className="text-white font-bold text-lg">You&apos;re on the board!</p>
                                            <p className="text-slate-400 text-sm mt-1">Your data is synced to the dashboard.</p>
                                        </div>
                                    </motion.div>
                                ) : (
                                    <motion.form
                                        key="form"
                                        initial={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        onSubmit={handleSubmit}
                                        className="flex flex-col gap-4"
                                    >
                                        <div>
                                            <label className="text-sm text-slate-300 font-medium block mb-2">Full Name</label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/70" size={16} />
                                                <input
                                                    type="text"
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    placeholder="e.g. Ramesh Kumar"
                                                    required
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-10 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-teal-500/60 transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-sm text-slate-300 font-medium block mb-2">Phone Number</label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/70" size={16} />
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    placeholder="e.g. 9876543210"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-10 py-3 text-white placeholder-slate-500 text-sm outline-none focus:border-teal-500/60 transition-all"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-sm text-slate-300 font-medium block mb-2">Skill / Trade</label>
                                            <div className="relative">
                                                <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/70 pointer-events-none z-10" size={16} />
                                                <select
                                                    value={skill}
                                                    onChange={(e) => setSkill(e.target.value)}
                                                    required
                                                    className="w-full border border-white/10 rounded-xl px-4 pl-10 py-3 text-white text-sm outline-none focus:border-teal-500/60 transition-all appearance-none cursor-pointer"
                                                    style={{ background: "rgba(15,23,42,0.95)" }}
                                                >
                                                    <option value="" disabled className="bg-slate-900 text-slate-400">Select skill...</option>
                                                    {SKILLS.map((s) => (
                                                        <option key={s} value={s} className="bg-slate-900 text-white">{s}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {skill === "Other" && (
                                            <input
                                                type="text"
                                                value={customSkill}
                                                onChange={(e) => setCustomSkill(e.target.value)}
                                                placeholder="Describe skill..."
                                                required
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-teal-500/60 transition-all"
                                            />
                                        )}

                                        <motion.button
                                            type="submit"
                                            disabled={loading}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="w-full btn-shimmer py-3.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-70 transition-all mt-1"
                                        >
                                            {loading ? "Registering..." : <><Zap size={16} /> Register Now</>}
                                        </motion.button>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
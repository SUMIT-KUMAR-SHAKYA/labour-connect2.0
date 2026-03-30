"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare, Phone, AlertCircle, Loader2, CheckCircle } from "lucide-react";
import { Worker } from "./WorkerMarquee";
import { supabase } from "@/supabaseClient";

interface SupportModalProps {
    worker: Worker | null;
    onClose: () => void;
}

export default function SupportModal({ worker, onClose }: SupportModalProps) {
    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!worker) return;
        setLoading(true);
        setError("");

        try {
            // 1. Verify Phone matches the worker
            const phoneStr = String(phone.trim());
            if (phoneStr !== String(worker.phone)) {
                setError("Phone number does not match this worker's registered profile.");
                setLoading(false);
                return;
            }

            // 2. Submit to support_requests table
            const { error: dbErr } = await supabase.from("support_requests").insert([{
                worker_id: worker.id,
                worker_name: worker.name,
                message: message.trim(),
                status: "pending"
            }]);

            if (dbErr) throw dbErr;

            setSuccess(true);
            setTimeout(() => {
                onClose();
                setSuccess(false);
                setPhone("");
                setMessage("");
            }, 3000);

        } catch (err: any) {
            setError(err.message || "Failed to submit request.");
        } finally {
            setLoading(false);
        }
    };

    if (!worker) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm relative rounded-2xl overflow-hidden shadow-2xl"
                    style={{ background: "rgba(15, 23, 42, 0.95)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-2">
                            <MessageSquare size={18} className="text-teal-400" />
                            <h2 className="text-sm font-bold text-white tracking-widest uppercase">Request Correction</h2>
                        </div>
                        <button onClick={onClose} className="p-1 rounded-full bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
                            <X size={16} />
                        </button>
                    </div>

                    <div className="p-6">
                        {success ? (
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center text-center py-6 space-y-4"
                            >
                                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center">
                                    <CheckCircle size={32} />
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-lg mb-1">Request Sent</h3>
                                    <p className="text-slate-400 text-sm">Our admin team will fix your profile shortly.</p>
                                </div>
                            </motion.div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <p className="text-white text-sm font-semibold mb-1">Profile: {worker.name}</p>
                                    <p className="text-slate-400 text-xs mb-4">Please verify your phone number to submit a correction request.</p>
                                </div>

                                {/* Phone Field */}
                                <div className="relative">
                                    <label className="text-xs text-slate-400 font-semibold mb-1 block">Verify Your Phone Number</label>
                                    <div className="relative">
                                        <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-400" />
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => { setPhone(e.target.value); setError(""); }}
                                            placeholder="e.g. 9876543210"
                                            required
                                            className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none focus:border-teal-500/60 focus:ring-1 focus:ring-teal-500/60 transition-all placeholder-slate-600"
                                        />
                                    </div>
                                </div>

                                {/* Message Field */}
                                <div className="relative">
                                    <label className="text-xs text-slate-400 font-semibold mb-1 block">What needs to be corrected?</label>
                                    <textarea
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="I updated my phone number to..."
                                        rows={3}
                                        required
                                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-teal-500/60 focus:ring-1 focus:ring-teal-500/60 transition-all placeholder-slate-600 resize-none custom-scrollbar"
                                    />
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2 text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-xs">
                                        <AlertCircle size={14} className="shrink-0 mt-0.5" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading || !phone || !message}
                                    className="w-full py-3 rounded-xl text-white font-bold text-sm flex items-center justify-center disabled:opacity-50 transition-all hover:scale-[1.02]"
                                    style={{
                                        background: "linear-gradient(135deg, #0d9488, #1d4ed8)",
                                        boxShadow: "0 0 20px rgba(13, 148, 136, 0.3)"
                                    }}
                                >
                                    {loading ? <Loader2 size={16} className="animate-spin" /> : "Submit Request"}
                                </button>
                            </form>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

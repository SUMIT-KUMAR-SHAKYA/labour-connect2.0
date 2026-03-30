"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, UserCog, Loader2, AlertCircle } from "lucide-react";
import { supabase } from "@/supabaseClient";
import { toast } from "sonner";

interface EditWorkerModalProps {
    workerId: number | null;
    onClose: () => void;
    onSaved: () => void;
}

export default function EditWorkerModal({ workerId, onClose, onSaved }: EditWorkerModalProps) {
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [phone, setPhone] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!workerId) return;
        const fetchWorker = async () => {
            setLoading(true);
            const { data, error: err } = await supabase
                .from("workers")
                .select("name, category, phone")
                .eq("id", workerId)
                .single();

            if (data) {
                setName(data.name || "");
                setCategory(data.category || "");
                setPhone(data.phone || "");
            } else if (err) {
                setError(err.message);
            }
            setLoading(false);
        };
        fetchWorker();
    }, [workerId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        const { error: err } = await supabase
            .from("workers")
            .update({
                name: name.trim(),
                category: category.trim(),
                phone: phone.trim(),
            })
            .eq("id", workerId);

        if (err) {
            setError(err.message);
        } else {
            toast.success("Worker profile updated successfully!");
            onSaved();
        }
        setSaving(false);
    };

    if (!workerId) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl"
                    style={{ background: "rgba(15, 23, 42, 0.95)", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                    <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-white/5">
                        <div className="flex items-center gap-2">
                            <UserCog size={18} className="text-teal-400" />
                            <h2 className="text-sm font-bold text-white tracking-widest uppercase">Edit Profile</h2>
                        </div>
                        <button onClick={onClose} className="p-1 rounded-full bg-white/5 text-slate-400 hover:text-white transition-colors">
                            <X size={16} />
                        </button>
                    </div>

                    <div className="p-6">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 gap-3">
                                <Loader2 size={24} className="animate-spin text-teal-400" />
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="text-xs text-slate-400 font-semibold mb-1 block">Full Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/60 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-semibold mb-1 block">Specialty</label>
                                    <input
                                        type="text"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        required
                                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/60 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-semibold mb-1 block">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/60 transition-all"
                                    />
                                </div>

                                {error && (
                                    <div className="flex flex-col gap-1 text-red-400 text-xs mt-2 border border-red-500/20 bg-red-500/10 p-2 rounded-lg">
                                        <div className="flex items-center gap-1.5"><AlertCircle size={14} />{error}</div>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full py-3 mt-4 rounded-xl text-white font-bold text-sm flex items-center justify-center transition-all hover:scale-[1.02] disabled:opacity-50"
                                    style={{
                                        background: "linear-gradient(135deg, #0d9488, #1d4ed8)",
                                    }}
                                >
                                    {saving ? <Loader2 size={16} className="animate-spin" /> : "Save Changes"}
                                </button>
                            </form>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

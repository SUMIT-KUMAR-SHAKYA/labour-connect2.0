"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Loader2, AlertCircle, ShieldX, Plus, Phone, FileText, Trash2 } from "lucide-react";
import { supabase } from "@/supabaseClient";
import { toast } from "sonner";

interface BlacklistEntry {
    id: string;
    customer_phone: string;
    reason: string;
    blocked_by: string;
    created_at: string;
}

export default function BlacklistPanel() {
    const [list, setList] = useState<BlacklistEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [phone, setPhone] = useState("");
    const [reason, setReason] = useState("");
    const [blocking, setBlocking] = useState(false);
    const [removingId, setRemovingId] = useState<string | null>(null);

    const fetchList = async () => {
        const { data, error: err } = await supabase
            .from("blacklist")
            .select("*")
            .order("created_at", { ascending: false });
        if (err) setError(err.message);
        else setList((data as BlacklistEntry[]) ?? []);
        setLoading(false);
    };

    useEffect(() => { fetchList(); }, []);

    const handleBlock = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone.trim()) return;
        setBlocking(true);
        const phoneStr = String(phone.trim());
        const { error: err } = await supabase.from("blacklist").insert([{
            customer_phone: phoneStr,
            reason: reason.trim() || "No reason provided",
            blocked_by: "admin",
        }]);
        if (err) {
            toast.error(err.message.includes("unique") ? "This number is already blocked." : err.message);
        } else {
            toast.success(`📵 ${phoneStr} has been blocked.`);
            setPhone(""); setReason("");
            fetchList();
        }
        setBlocking(false);
    };

    const handleUnblock = async (entry: BlacklistEntry) => {
        setRemovingId(entry.id);
        const { error: err } = await supabase.from("blacklist").delete().eq("id", entry.id);
        if (!err) {
            setList((prev) => prev.filter((e) => e.id !== entry.id));
            toast.success(`✅ ${entry.customer_phone} has been unblocked.`);
        } else {
            toast.error("Failed to unblock. Please try again.");
        }
        setRemovingId(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <ShieldAlert size={18} className="text-red-400" />
                <h2 className="text-white font-semibold text-base">Blacklist Management</h2>
                <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full font-semibold">
                    {list.length} blocked
                </span>
            </div>

            {/* Add Block Form */}
            <div
                className="rounded-2xl p-5"
                style={{
                    background: "rgba(15, 23, 42, 0.7)",
                    border: "1px solid rgba(255,255,255,0.07)",
                }}
            >
                <h3 className="text-white text-sm font-semibold mb-4 flex items-center gap-2">
                    <Plus size={15} className="text-red-400" /> Block a User
                </h3>
                <form onSubmit={handleBlock} className="grid sm:grid-cols-3 gap-3">
                    <div className="relative">
                        <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Customer phone number"
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-white text-sm outline-none focus:border-red-500/40 transition-colors placeholder-slate-600"
                        />
                    </div>
                    <div className="relative">
                        <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Reason (optional)"
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2.5 text-white text-sm outline-none focus:border-red-500/40 transition-colors placeholder-slate-600"
                        />
                    </div>
                    <motion.button
                        type="submit"
                        disabled={blocking}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60"
                        style={{ background: "linear-gradient(135deg, #dc2626, #9f1239)" }}
                    >
                        {blocking ? <Loader2 size={14} className="animate-spin" /> : <ShieldX size={14} />}
                        {blocking ? "Blocking…" : "Block User"}
                    </motion.button>
                </form>
            </div>

            {/* Blocked List */}
            <div
                className="rounded-2xl overflow-hidden"
                style={{
                    background: "rgba(15, 23, 42, 0.6)",
                    border: "1px solid rgba(255,255,255,0.07)",
                }}
            >
                {loading ? (
                    <div className="flex items-center justify-center py-16 gap-3">
                        <Loader2 className="animate-spin text-teal-400" size={20} />
                        <span className="text-slate-400 text-sm">Loading blacklist…</span>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center py-16 gap-2 text-red-400 text-sm">
                        <AlertCircle size={16} />{error}
                    </div>
                ) : list.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 text-sm">
                        No blocked users. The platform is clean! ✅
                    </div>
                ) : (
                    <table className="w-full min-w-[540px]">
                        <thead>
                            <tr className="border-b text-[10px] text-slate-500 uppercase tracking-widest"
                                style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                                {["Phone", "Reason", "Blocked By", "Date", "Action"].map((h) => (
                                    <th key={h} className="text-left px-4 py-3 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {list.map((entry) => (
                                    <motion.tr
                                        key={entry.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="border-b hover:bg-white/3 transition-colors"
                                        style={{ borderColor: "rgba(255,255,255,0.04)" }}
                                    >
                                        <td className="px-4 py-3 font-mono text-xs text-red-300">{entry.customer_phone}</td>
                                        <td className="px-4 py-3 text-slate-400 text-xs">{entry.reason || "—"}</td>
                                        <td className="px-4 py-3 text-slate-500 text-xs">{entry.blocked_by}</td>
                                        <td className="px-4 py-3 text-slate-500 text-xs">
                                            {entry.created_at ? new Date(entry.created_at).toLocaleDateString("en-IN", {
                                                day: "2-digit", month: "short", year: "numeric"
                                            }) : "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => handleUnblock(entry)}
                                                disabled={removingId === entry.id}
                                                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl font-semibold transition-all hover:scale-105 disabled:opacity-50"
                                                style={{
                                                    background: "rgba(16,185,129,0.1)",
                                                    color: "#10b981",
                                                    border: "1px solid rgba(16,185,129,0.25)",
                                                }}
                                            >
                                                {removingId === entry.id
                                                    ? <Loader2 size={11} className="animate-spin" />
                                                    : <Trash2 size={11} />
                                                }
                                                Unblock
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

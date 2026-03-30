"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Loader2, AlertCircle, CheckCircle, Wrench } from "lucide-react";
import { supabase } from "@/supabaseClient";
import { toast } from "sonner";
import EditWorkerModal from "./EditWorkerModal";

interface SupportRequest {
    id: string;
    worker_id: number;
    worker_name: string;
    message: string;
    status: "pending" | "resolved";
    created_at: string;
}

export default function SupportInbox() {
    const [requests, setRequests] = useState<SupportRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingWorkerId, setEditingWorkerId] = useState<number | null>(null);

    const fetchRequests = async () => {
        setLoading(true);
        const { data, error: err } = await supabase
            .from("support_requests")
            .select("*")
            .order("created_at", { ascending: false });
        if (err) setError(err.message);
        else setRequests(data as SupportRequest[]);
        setLoading(false);
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleResolve = async (id: string) => {
        const { error: err } = await supabase
            .from("support_requests")
            .update({ status: "resolved" })
            .eq("id", id);
        
        if (!err) {
            setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: "resolved" } : r));
            toast.success("Request marked as resolved.");
        } else {
            toast.error("Failed to resolve request.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <MessageSquare size={18} className="text-teal-400" />
                    <h2 className="text-white font-semibold text-base">Support Inbox</h2>
                    <span className="text-[10px] bg-teal-500/20 text-teal-400 border border-teal-500/30 px-2 py-0.5 rounded-full font-semibold">
                        {requests.filter(r => r.status === "pending").length} Pending
                    </span>
                </div>
                <button onClick={fetchRequests} className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1 bg-white/5 py-1.5 px-3 rounded-lg border border-white/5">
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-24 gap-3">
                    <Loader2 className="animate-spin text-teal-400" size={22} />
                    <span className="text-slate-400">Loading inbox…</span>
                </div>
            ) : error ? (
                <div className="flex items-center justify-center py-24 gap-2 text-red-400">
                    <AlertCircle size={18} /><span>{error}</span>
                </div>
            ) : requests.length === 0 ? (
                <div className="text-center py-16 text-slate-500 text-sm bg-slate-800/20 rounded-2xl border border-white/5">
                    Inbox is empty. No correction requests!
                </div>
            ) : (
                <div className="grid gap-3">
                    <AnimatePresence>
                        {requests.map((req, i) => (
                            <motion.div
                                key={req.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between transition-all"
                                style={{
                                    background: req.status === "pending" ? "rgba(15, 23, 42, 0.7)" : "rgba(15, 23, 42, 0.3)",
                                    border: req.status === "pending" ? "1px solid rgba(20,184,166,0.2)" : "1px solid rgba(255,255,255,0.05)",
                                    opacity: req.status === "pending" ? 1 : 0.6
                                }}
                            >
                                <div className="flex-1 min-w-0 pr-4">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-white font-bold text-sm truncate">{req.worker_name} <span className="text-slate-500 text-xs font-normal ml-1">#ID: {req.worker_id}</span></h3>
                                        {req.status === "pending" ? (
                                            <span className="px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">Action Needed</span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Resolved</span>
                                        )}
                                    </div>
                                    <p className="text-slate-300 text-sm whitespace-pre-wrap mt-2">{req.message}</p>
                                    <p className="text-slate-500 text-[10px] mt-3">
                                        {new Date(req.created_at).toLocaleString("en-IN")}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0 md:flex-col md:items-end w-full md:w-auto mt-2 md:mt-0 pt-3 border-t md:border-t-0 md:pl-4 md:border-l border-white/5">
                                    {req.status === "pending" && (
                                        <>
                                            <button
                                                onClick={() => setEditingWorkerId(req.worker_id)}
                                                className="flex-1 md:w-[120px] flex items-center justify-center gap-1.5 py-2 rounded-xl text-white font-semibold text-xs transition-all hover:scale-[1.02]"
                                                style={{ background: "linear-gradient(135deg, #0d9488, #1d4ed8)", boxShadow: "0 0 15px rgba(20,184,166,0.2)" }}
                                            >
                                                <Wrench size={12} /> Quick Fix
                                            </button>
                                            <button
                                                onClick={() => handleResolve(req.id)}
                                                className="flex-1 md:w-[120px] flex items-center justify-center gap-1.5 py-2 rounded-xl text-emerald-400 font-semibold text-xs border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 transition-all"
                                            >
                                                <CheckCircle size={12} /> Mark Fixed
                                            </button>
                                        </>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {editingWorkerId && (
                <EditWorkerModal
                    workerId={editingWorkerId}
                    onClose={() => setEditingWorkerId(null)}
                    onSaved={() => {
                        setEditingWorkerId(null);
                        // Optional: auto-resolve the associated pending request. Wait, better left manual.
                    }}
                />
            )}
        </div>
    );
}

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Loader2, AlertCircle, UserCheck, UserX, UserCog } from "lucide-react";
import { supabase } from "@/supabaseClient";
import { toast } from "sonner";
import EditWorkerModal from "./EditWorkerModal";

interface WorkerRow {
    id: number;
    name: string;
    category: string;
    phone: string;
    agent_name: string;
    is_active: boolean;
    created_at: string;
}

export default function WorkersPanel() {
    const [workers, setWorkers] = useState<WorkerRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [togglingId, setTogglingId] = useState<number | null>(null);
    const [editingWorkerId, setEditingWorkerId] = useState<number | null>(null);

    const fetchWorkers = async () => {
        setLoading(true);
        const { data, error: err } = await supabase
            .from("workers")
            .select("id, name, category, phone, agent_name, is_active, created_at")
            .order("created_at", { ascending: false });
        if (err) setError(err.message);
        else setWorkers((data as WorkerRow[]) ?? []);
        setLoading(false);
    };

    useEffect(() => {
        fetchWorkers();
    }, []);

    const handleToggle = async (worker: WorkerRow) => {
        setTogglingId(worker.id);
        const newStatus = !worker.is_active;
        const { error: err } = await supabase
            .from("workers")
            .update({ is_active: newStatus })
            .eq("id", worker.id);

        if (!err) {
            setWorkers((prev) => prev.map((w) => w.id === worker.id ? { ...w, is_active: newStatus } : w));
            toast.success(`${worker.name} marked as ${newStatus ? "Active" : "Inactive"}`);
        } else {
            toast.error("Failed to update worker status");
        }
        setTogglingId(null);
    };

    if (loading) return (
        <div className="flex items-center justify-center py-24 gap-3">
            <Loader2 className="animate-spin text-teal-400" size={22} />
            <span className="text-slate-400">Loading workers…</span>
        </div>
    );

    if (error) return (
        <div className="flex items-center justify-center py-24 gap-2 text-red-400">
            <AlertCircle size={18} /><span>{error}</span>
        </div>
    );

    return (
        <div>
            <div className="flex items-center gap-3 mb-5">
                <Users size={18} className="text-teal-400" />
                <h2 className="text-white font-semibold text-base">Worker Management</h2>
                <span className="text-[10px] bg-teal-500/20 text-teal-400 border border-teal-500/30 px-2 py-0.5 rounded-full">
                    {workers.length} workers
                </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {workers.map((worker, i) => (
                    <motion.div
                        key={worker.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="rounded-2xl p-4 flex items-center gap-4"
                        style={{
                            background: worker.is_active
                                ? "rgba(15, 23, 42, 0.7)"
                                : "rgba(15, 23, 42, 0.35)",
                            border: worker.is_active
                                ? "1px solid rgba(20,184,166,0.15)"
                                : "1px solid rgba(255,255,255,0.05)",
                            opacity: worker.is_active ? 1 : 0.6,
                        }}
                    >
                        {/* Avatar */}
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                            style={{
                                background: worker.is_active
                                    ? "linear-gradient(135deg, #0d9488, #1d4ed8)"
                                    : "rgba(100,116,139,0.3)",
                            }}
                        >
                            {worker.name?.slice(0, 2).toUpperCase() || "??"}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-semibold truncate">{worker.name}</p>
                            <p className="text-slate-400 text-xs truncate">{worker.category || "Unspecified"}</p>
                            {worker.agent_name && (
                                <p className="text-slate-600 text-[10px] mt-0.5">Agent: {worker.agent_name}</p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-2 shrink-0 items-end">
                            <button
                                onClick={() => handleToggle(worker)}
                                disabled={togglingId === worker.id}
                                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all w-24"
                                style={{
                                    background: worker.is_active
                                        ? "rgba(16,185,129,0.15)"
                                        : "rgba(239,68,68,0.1)",
                                    color: worker.is_active ? "#10b981" : "#f87171",
                                    border: worker.is_active
                                        ? "1px solid rgba(16,185,129,0.3)"
                                        : "1px solid rgba(239,68,68,0.25)",
                                }}
                            >
                                {togglingId === worker.id ? (
                                    <Loader2 size={12} className="animate-spin" />
                                ) : worker.is_active ? (
                                    <><UserCheck size={12} /> Active</>
                                ) : (
                                    <><UserX size={12} /> Inactive</>
                                )}
                            </button>
                            <button
                                onClick={() => setEditingWorkerId(worker.id)}
                                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all w-24 hover:scale-105"
                                style={{
                                    background: "rgba(255,255,255,0.05)",
                                    color: "#94a3b8",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                }}
                            >
                                <UserCog size={12} /> Edit
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {workers.length === 0 && (
                <div className="text-center py-16 text-slate-500 text-sm">
                    No workers found. Register workers from the public page.
                </div>
            )}

            {editingWorkerId && (
                <EditWorkerModal
                    workerId={editingWorkerId}
                    onClose={() => setEditingWorkerId(null)}
                    onSaved={() => {
                        setEditingWorkerId(null);
                        fetchWorkers();
                    }}
                />
            )}
        </div>
    );
}

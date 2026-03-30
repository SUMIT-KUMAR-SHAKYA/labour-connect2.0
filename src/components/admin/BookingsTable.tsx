"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, Loader2, AlertCircle, Zap } from "lucide-react";
import { supabase } from "@/supabaseClient";
import { toast } from "sonner";

type BookingStatus = "pending" | "paid" | "completed" | "cancelled";

interface Booking {
    id: string;
    worker_id: string;
    customer_name: string;
    customer_phone: string;
    amount: string;
    status: BookingStatus;
    created_at: string;
}

const STATUS_STYLES: Record<BookingStatus, { label: string; color: string; bg: string }> = {
    pending:   { label: "Pending",   color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
    paid:      { label: "Paid",      color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
    completed: { label: "Completed", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
    cancelled: { label: "Cancelled", color: "#ef4444", bg: "rgba(239,68,68,0.1)"  },
};

function StatusBadge({ status }: { status: BookingStatus }) {
    const s = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
    return (
        <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
            style={{ color: s.color, background: s.bg, border: `1px solid ${s.color}40` }}
        >
            {s.label}
        </span>
    );
}

function StatusSelect({ bookingId, current, onChange }: {
    bookingId: string; current: BookingStatus; onChange: (id: string, s: BookingStatus) => void;
}) {
    const [updating, setUpdating] = useState(false);

    const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value as BookingStatus;
        setUpdating(true);
        const { error } = await supabase.from("bookings").update({ status: newStatus }).eq("id", bookingId);
        if (!error) {
            onChange(bookingId, newStatus);
            toast.success(`Status updated to "${newStatus}"`);
        } else {
            toast.error("Failed to update status");
        }
        setUpdating(false);
    };

    return (
        <div className="relative flex items-center">
            {updating ? (
                <Loader2 size={14} className="animate-spin text-teal-400" />
            ) : (
                <>
                    <select
                        value={current}
                        onChange={handleChange}
                        className="appearance-none bg-white/5 border border-white/10 text-white text-xs rounded-lg pl-2.5 pr-7 py-1.5 outline-none focus:border-teal-500/50 cursor-pointer hover:bg-white/10 transition-colors"
                    >
                        {Object.entries(STATUS_STYLES).map(([key, val]) => (
                            <option key={key} value={key} className="bg-slate-900">{val.label}</option>
                        ))}
                    </select>
                    <ChevronDown size={12} className="absolute right-2 text-slate-400 pointer-events-none" />
                </>
            )}
        </div>
    );
}

export default function BookingsTable() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
    const [error, setError] = useState("");

    const fetchBookings = useCallback(async () => {
        const { data, error: err } = await supabase
            .from("bookings")
            .select("*")
            .order("created_at", { ascending: false });
        if (err) { setError(err.message); }
        else { setBookings(data as Booking[]); }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchBookings();

        const channel = supabase
            .channel("admin-bookings-feed")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "bookings" }, (payload) => {
                const nb = payload.new as Booking;
                setBookings((prev) => [nb, ...prev]);
                toast.success("🔔 New Booking!", {
                    description: `${nb.customer_name} · ₹${nb.amount}`,
                    style: { background: "rgba(15,23,42,0.97)", border: "1px solid rgba(20,184,166,0.3)" },
                });
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [fetchBookings]);

    const handleStatusChange = (id: string, newStatus: BookingStatus) => {
        setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: newStatus } : b));
    };

    const filtered = bookings.filter((b) => {
        const matchSearch = search === "" ||
            b.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
            b.customer_phone?.includes(search);
        const matchStatus = statusFilter === "all" || b.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div
            className="rounded-2xl overflow-hidden"
            style={{
                background: "rgba(15, 23, 42, 0.6)",
                border: "1px solid rgba(255,255,255,0.07)",
            }}
        >
            {/* Table Header */}
            <div className="p-4 border-b flex flex-col sm:flex-row gap-3 items-start sm:items-center"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2 flex-1">
                    <Zap size={15} className="text-teal-400 shrink-0" />
                    <h2 className="text-sm font-semibold text-white">Live Bookings</h2>
                    <span className="ml-1 text-[10px] bg-teal-500/20 text-teal-400 border border-teal-500/30 px-2 py-0.5 rounded-full font-medium">
                        {filtered.length} records
                    </span>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    {/* Search */}
                    <div className="relative flex-1 sm:w-48">
                        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name / phone…"
                            className="w-full bg-white/5 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-white text-xs outline-none focus:border-teal-500/40 transition-colors placeholder-slate-600"
                        />
                    </div>
                    {/* Status Filter */}
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | "all")}
                            className="appearance-none bg-white/5 border border-white/10 text-slate-300 text-xs rounded-lg pl-2.5 pr-7 py-1.5 outline-none focus:border-teal-500/40 cursor-pointer"
                        >
                            <option value="all" className="bg-slate-900">All Status</option>
                            {Object.entries(STATUS_STYLES).map(([key, val]) => (
                                <option key={key} value={key} className="bg-slate-900">{val.label}</option>
                            ))}
                        </select>
                        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex items-center justify-center py-16 gap-3">
                        <Loader2 className="animate-spin text-teal-400" size={20} />
                        <span className="text-slate-400 text-sm">Loading bookings…</span>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center py-16 gap-2 text-red-400">
                        <AlertCircle size={16} /> <span className="text-sm">{error}</span>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 text-sm">No bookings match your filters.</div>
                ) : (
                    <table className="w-full min-w-[680px]">
                        <thead>
                            <tr className="border-b text-[10px] text-slate-500 uppercase tracking-widest"
                                style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                                {["Customer", "Phone", "Worker ID", "Amount", "Status", "Date", "Action"].map((h) => (
                                    <th key={h} className="text-left px-4 py-3 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence initial={false}>
                                {filtered.map((b, i) => (
                                    <motion.tr
                                        key={b.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ delay: i < 10 ? i * 0.025 : 0 }}
                                        className="border-b hover:bg-white/3 transition-colors"
                                        style={{ borderColor: "rgba(255,255,255,0.04)" }}
                                    >
                                        <td className="px-4 py-3 text-white text-sm font-medium">{b.customer_name || "—"}</td>
                                        <td className="px-4 py-3 text-slate-400 text-xs font-mono">{b.customer_phone || "—"}</td>
                                        <td className="px-4 py-3 text-slate-400 text-xs">{b.worker_id || "—"}</td>
                                        <td className="px-4 py-3 text-teal-400 text-sm font-bold">₹{b.amount}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={b.status as BookingStatus} />
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 text-xs">
                                            {b.created_at ? new Date(b.created_at).toLocaleDateString("en-IN", {
                                                day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
                                            }) : "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusSelect
                                                bookingId={b.id}
                                                current={b.status as BookingStatus}
                                                onChange={handleStatusChange}
                                            />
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

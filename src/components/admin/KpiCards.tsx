"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { IndianRupee, CalendarCheck, Clock, Wifi } from "lucide-react";
import { supabase } from "@/supabaseClient";

interface KpiData {
    totalRevenue: number;
    totalBookings: number;
    pendingTasks: number;
    connected: boolean;
}

function KpiCard({
    label, value, sub, icon, gradient, delay,
}: {
    label: string; value: string; sub: string;
    icon: React.ReactNode; gradient: string; delay: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className="rounded-2xl p-5 relative overflow-hidden"
            style={{
                background: "rgba(15, 23, 42, 0.7)",
                border: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
            }}
        >
            {/* Background glow */}
            <div
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{ background: gradient }}
            />
            <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: gradient, opacity: 0.9 }}
                    >
                        {icon}
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">{label}</span>
                </div>
                <p className="text-3xl font-black text-white leading-none">{value}</p>
                <p className="text-slate-500 text-xs mt-2">{sub}</p>
            </div>
        </motion.div>
    );
}

export default function KpiCards() {
    const [data, setData] = useState<KpiData>({
        totalRevenue: 0, totalBookings: 0, pendingTasks: 0, connected: false,
    });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const [revRes, totalRes, pendingRes] = await Promise.all([
            supabase.from("bookings").select("amount"),
            supabase.from("bookings").select("id", { count: "exact", head: true }),
            supabase.from("bookings").select("id", { count: "exact", head: true }).neq("status", "completed"),
        ]);

        const revenue = (revRes.data ?? []).reduce(
            (sum: number, row: any) => sum + (parseFloat(row.amount) || 0), 0
        );

        setData({
            totalRevenue: revenue,
            totalBookings: totalRes.count ?? 0,
            pendingTasks: pendingRes.count ?? 0,
            connected: true,
        });
        setLoading(false);
    };

    useEffect(() => {
        fetchData();

        // Refresh KPIs when new booking arrives
        const channel = supabase
            .channel("kpi-refresh")
            .on("postgres_changes", { event: "INSERT", schema: "public", table: "bookings" }, fetchData)
            .on("postgres_changes", { event: "UPDATE", schema: "public", table: "bookings" }, fetchData)
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, []);

    const cards = [
        {
            label: "Total Revenue",
            value: loading ? "—" : `₹${data.totalRevenue.toLocaleString("en-IN")}`,
            sub: "Lifetime earnings from all bookings",
            icon: <IndianRupee size={18} className="text-white" />,
            gradient: "linear-gradient(135deg, #0d9488, #0891b2)",
            delay: 0,
        },
        {
            label: "Total Bookings",
            value: loading ? "—" : String(data.totalBookings),
            sub: "All time booking records",
            icon: <CalendarCheck size={18} className="text-white" />,
            gradient: "linear-gradient(135deg, #1d4ed8, #7c3aed)",
            delay: 0.05,
        },
        {
            label: "Pending Tasks",
            value: loading ? "—" : String(data.pendingTasks),
            sub: "Bookings not yet completed",
            icon: <Clock size={18} className="text-white" />,
            gradient: "linear-gradient(135deg, #d97706, #dc2626)",
            delay: 0.1,
        },
        {
            label: "System Health",
            value: loading ? "—" : (data.connected ? "Online" : "Offline"),
            sub: data.connected ? "Supabase Realtime active" : "Check connection",
            icon: <Wifi size={18} className="text-white" />,
            gradient: data.connected
                ? "linear-gradient(135deg, #059669, #0d9488)"
                : "linear-gradient(135deg, #9f1239, #dc2626)",
            delay: 0.15,
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => (
                <KpiCard key={card.label} {...card} />
            ))}
        </div>
    );
}

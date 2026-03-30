"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence, stagger, useAnimate } from "framer-motion";
import {
    X, Users, TrendingUp, Shield, Phone,
    Calendar, Star, BarChart3, Download, LogOut,
    Zap, Eye, Activity, DollarSign, Radio, Sliders,
    Lock, Crown, UserCheck, PieChart, ChevronRight
} from "lucide-react";
import { Worker } from "./WorkerMarquee";
import { REGISTERED_AGENTS } from "./AgentLogin";

// ─── Types ───────────────────────────────────────────────────────────────────
interface AdminDashboardProps {
    isOpen: boolean;
    onClose: () => void;
    workers: Worker[];
}

type AuthRole = "CEO" | "PARTNER" | null;
type ActiveTab = "overview" | "agents" | "workers" | "traffic" | "revenue";

// ─── Credentials ─────────────────────────────────────────────────────────────
const CREDENTIALS = {
    CEO_SUMIT: { pass: "ceo786", role: "CEO" as AuthRole, name: "Sumit Shakya", title: "CEO" },
    PTNR_01: { pass: "ptnr123", role: "PARTNER" as AuthRole, name: "Abhishek", title: "Partner" },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function todayStr() { return new Date().toISOString().slice(0, 10); }

function maskPhone(phone?: string): string {
    if (!phone) return "—";
    const digits = phone.replace(/\D/g, "");
    return digits.length >= 5 ? `${digits.slice(0, 2)}XXX-XXXX` : "98XXX-XXXX";
}

// ─── Mini SVG Line Chart ─────────────────────────────────────────────────────
function LineChart({ data, color }: { data: number[]; color: string }) {
    if (data.length < 2) return null;
    const max = Math.max(...data, 1);
    const w = 280, h = 80;
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * (h - 8)}`).join(" ");
    const fill = `${pts} ${w},${h} 0,${h}`;
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 80 }}>
            <defs>
                <linearGradient id={`lg-${color}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.35" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <polygon points={fill} fill={`url(#lg-${color})`} />
            <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {data.map((v, i) => (
                <circle key={i} cx={(i / (data.length - 1)) * w} cy={h - (v / max) * (h - 8)} r="3" fill={color} />
            ))}
        </svg>
    );
}

// ─── Mini SVG Pie Chart ──────────────────────────────────────────────────────
function PieSlice({ slices }: { slices: { label: string; value: number; color: string }[] }) {
    const total = slices.reduce((s, v) => s + v.value, 0) || 1;
    let cursor = -Math.PI / 2;
    const r = 40, cx = 50, cy = 50;
    const paths = slices.map((s) => {
        const angle = (s.value / total) * 2 * Math.PI;
        const x1 = cx + r * Math.cos(cursor), y1 = cy + r * Math.sin(cursor);
        cursor += angle;
        const x2 = cx + r * Math.cos(cursor), y2 = cy + r * Math.sin(cursor);
        const large = angle > Math.PI ? 1 : 0;
        return { d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`, color: s.color, label: s.label, val: s.value };
    });
    return (
        <div className="flex items-center gap-4">
            <svg viewBox="0 0 100 100" className="w-24 h-24 flex-shrink-0">
                {paths.map((p, i) => <path key={i} d={p.d} fill={p.color} opacity={0.85} stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />)}
                <circle cx={cx} cy={cy} r={18} fill="rgba(2,6,23,0.9)" />
            </svg>
            <div className="flex flex-col gap-1">
                {paths.map((p, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs text-slate-300">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.color }} />
                        {p.label} <span className="text-slate-500 ml-1">{p.val}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Profile Avatar (Pulse Glow) ─────────────────────────────────────────────
function ProfileAvatar({ label, sublabel, emoji, glowColor, onClick }: {
    label: string; sublabel: string; emoji: string; glowColor: string; onClick: () => void;
}) {
    return (
        <motion.button
            whileHover={{ scale: 1.08, y: -4 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            className="flex flex-col items-center gap-4 group"
        >
            <div className="relative">
                {/* Animated rings */}
                <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: glowColor, filter: "blur(16px)" }}
                />
                <div
                    className="relative w-28 h-28 rounded-full flex items-center justify-center text-5xl border-2 select-none"
                    style={{
                        background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.15), rgba(0,0,0,0.4))`,
                        borderColor: glowColor,
                        boxShadow: `0 0 30px ${glowColor}99, 0 0 60px ${glowColor}33`,
                    }}
                >
                    {emoji}
                </div>
            </div>
            <div className="text-center">
                <p className="text-white font-bold text-sm">{label}</p>
                <p className="text-xs mt-0.5" style={{ color: glowColor }}>{sublabel}</p>
            </div>
        </motion.button>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard({ isOpen, onClose, workers }: AdminDashboardProps) {
    // Auth state
    const [selectedProfile, setSelectedProfile] = useState<"CEO_SUMIT" | "PTNR_01" | null>(null);
    const [pw, setPw] = useState("");
    const [pwErr, setPwErr] = useState("");
    const [role, setRole] = useState<AuthRole>(null);
    const [authedName, setAuthedName] = useState("");

    // Dashboard state
    const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
    const [adFrequency, setAdFrequency] = useState(5);
    const [liveVisitors] = useState(() => Math.floor(Math.random() * 120) + 40);
    const [totalPageViews] = useState(() => Math.floor(Math.random() * 8000) + 2000);

    // Fake traffic data (last 7 days simulated)
    const trafficData = useMemo(() => Array.from({ length: 7 }, (_, i) => Math.floor(Math.random() * 400) + 100 + i * 30), []);
    const revenueData = useMemo(() => Array.from({ length: 7 }, (_, i) => Math.floor(Math.random() * 120) + 20 + i * 10), []);

    // Computed stats
    const today = todayStr();
    const todayRegistrations = useMemo(() => workers.filter((w) => w.timestamp?.startsWith(today)).length, [workers, today]);

    const agentStats = useMemo(() => {
        const map: Record<string, { name: string; count: number; today: number }> = {};
        Object.entries(REGISTERED_AGENTS).forEach(([id, a]) => {
            map[id] = { name: a.name, count: 0, today: 0 };
        });
        workers.forEach((w) => {
            if (!w.agentId) return;
            if (!map[w.agentId]) map[w.agentId] = { name: w.agentName ?? w.agentId, count: 0, today: 0 };
            map[w.agentId].count += 1;
            if (w.timestamp?.startsWith(today)) map[w.agentId].today += 1;
        });
        return Object.entries(map).map(([id, val]) => ({ id, ...val }));
    }, [workers, today]);

    // Category distribution for pie chart
    const categoryData = useMemo(() => {
        const cats: Record<string, number> = {};
        workers.forEach((w) => { cats[w.role] = (cats[w.role] ?? 0) + 1; });
        const colors = ["#f59e0b", "#3b82f6", "#10b981", "#8b5cf6", "#ef4444", "#ec4899"];
        return Object.entries(cats).slice(0, 6).map(([label, value], i) => ({ label, value, color: colors[i % colors.length] }));
    }, [workers]);

    // Ad revenue: each ad shown every `adFrequency` profiles = ~₹0.50 per ad
    const adRevenue = useMemo(() => {
        const adsFired = Math.floor(workers.length / adFrequency);
        return (adsFired * 0.5).toFixed(2);
    }, [workers.length, adFrequency]);

    // Reset on close
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setSelectedProfile(null);
                setPw("");
                setPwErr("");
                setRole(null);
                setAuthedName("");
                setActiveTab("overview");
            }, 400);
        }
    }, [isOpen]);

    // ── Handlers ──
    const handleProfileClick = (profileId: "CEO_SUMIT" | "PTNR_01") => {
        setSelectedProfile(profileId);
        setPw("");
        setPwErr("");
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProfile) return;
        const cred = CREDENTIALS[selectedProfile];
        if (pw === cred.pass) {
            setRole(cred.role);
            setAuthedName(cred.name);
            setPwErr("");
        } else {
            setPwErr("Incorrect password. Try again.");
        }
    };

    const handleLogout = () => {
        setRole(null);
        setAuthedName("");
        setSelectedProfile(null);
        setPw("");
        setPwErr("");
        setActiveTab("overview");
    };

    const exportCSV = () => {
        const header = "Name,Role,Phone,Rating,AgentID,AgentName,Timestamp\n";
        const rows = workers
            .map((w) => `"${w.name}","${w.role}","${role === "CEO" ? (w.phone ?? "") : maskPhone(w.phone)}","${w.rating.toFixed(1)}","${w.agentId ?? ""}","${w.agentName ?? ""}","${w.timestamp ?? ""}"`)
            .join("\n");
        const blob = new Blob([header + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `labourconnect_${today}.csv`; a.click();
        URL.revokeObjectURL(url);
    };

    // ── Theme helpers
    const isCEO = role === "CEO";
    const accentColor = isCEO ? "#f59e0b" : "#3b82f6";
    const accentGlow = isCEO ? "rgba(245,158,11,0.4)" : "rgba(59,130,246,0.4)";
    const accentGradient = isCEO
        ? "linear-gradient(135deg,#f59e0b,#d97706)"
        : "linear-gradient(135deg,#3b82f6,#2563eb)";
    const borderColor = isCEO ? "rgba(245,158,11,0.3)" : "rgba(59,130,246,0.3)";

    // ── CEO-only tabs
    const tabs: { id: ActiveTab; icon: React.ElementType; label: string; ceoOnly?: boolean }[] = [
        { id: "overview", icon: BarChart3, label: "Overview" },
        { id: "workers", icon: Users, label: "Workers" },
        { id: "agents", icon: UserCheck, label: "Agents" },
        { id: "traffic", icon: Activity, label: "Traffic", ceoOnly: true },
        { id: "revenue", icon: DollarSign, label: "Revenue", ceoOnly: true },
    ];
    const visibleTabs = tabs.filter((t) => !t.ceoOnly || isCEO);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[300] flex items-center justify-center p-3 md:p-6"
                    style={{ backdropFilter: "blur(20px)", background: "rgba(2,6,23,0.95)" }}
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.88, opacity: 0, y: 20 }}
                        transition={{ type: "spring", stiffness: 280, damping: 26 }}
                        className="relative w-full max-w-5xl max-h-[92vh] rounded-2xl overflow-hidden flex flex-col"
                        style={{
                            background: "linear-gradient(160deg,rgba(10,15,40,0.99),rgba(2,6,23,1))",
                            border: `1px solid ${borderColor}`,
                            boxShadow: `0 0 100px ${accentGlow}, 0 30px 80px rgba(0,0,0,0.9)`,
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Animated top bar */}
                        <div
                            className="h-1 w-full flex-shrink-0"
                            style={{
                                background: isCEO || !role
                                    ? "linear-gradient(90deg,#f59e0b,#fbbf24,#d97706,#f59e0b)"
                                    : "linear-gradient(90deg,#3b82f6,#60a5fa,#2563eb,#3b82f6)",
                                backgroundSize: "200% auto",
                                animation: "shimmer 3s linear infinite",
                            }}
                        />

                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-all"
                        >
                            <X size={16} />
                        </button>

                        {/* ══════════════════════════════════════════════════════ */}
                        {/* PHASE 1: PROFILE GATE                                 */}
                        {/* ══════════════════════════════════════════════════════ */}
                        {!role && !selectedProfile && (
                            <motion.div
                                key="profile-gate"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="flex flex-col items-center justify-center flex-1 p-10 gap-10"
                            >
                                <div className="text-center">
                                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5" style={{ background: "linear-gradient(135deg,#f59e0b,#3b82f6)", boxShadow: "0 0 30px rgba(245,158,11,0.3)" }}>
                                        <Shield className="text-white" size={28} />
                                    </div>
                                    <h2 className="text-3xl font-black text-white tracking-tight mb-2">Command Center</h2>
                                    <p className="text-slate-400 text-sm">Select your profile to continue</p>
                                </div>

                                <div className="flex items-center gap-16 md:gap-24">
                                    <ProfileAvatar
                                        label="Sumit Shakya"
                                        sublabel="CEO · God Mode"
                                        emoji="👑"
                                        glowColor="#f59e0b"
                                        onClick={() => handleProfileClick("CEO_SUMIT")}
                                    />
                                    <div className="w-px h-24 bg-white/10" />
                                    <ProfileAvatar
                                        label="Abhishek"
                                        sublabel="Partner · Limited Mode"
                                        emoji="🤝"
                                        glowColor="#3b82f6"
                                        onClick={() => handleProfileClick("PTNR_01")}
                                    />
                                </div>

                                <p className="text-slate-600 text-xs">Shift+A to open this panel</p>
                            </motion.div>
                        )}

                        {/* ══════════════════════════════════════════════════════ */}
                        {/* PHASE 2: PASSWORD INPUT                               */}
                        {/* ══════════════════════════════════════════════════════ */}
                        {!role && selectedProfile && (
                            <motion.div
                                key="password-gate"
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -40 }}
                                className="flex flex-col items-center justify-center flex-1 p-10"
                            >
                                {/* Profile badge */}
                                <motion.div
                                    initial={{ scale: 0.7, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ type: "spring", stiffness: 300 }}
                                    className="flex flex-col items-center gap-3 mb-8"
                                >
                                    <div
                                        className="w-20 h-20 rounded-full flex items-center justify-center text-4xl border-2"
                                        style={{
                                            borderColor: selectedProfile === "CEO_SUMIT" ? "#f59e0b" : "#3b82f6",
                                            boxShadow: `0 0 30px ${selectedProfile === "CEO_SUMIT" ? "rgba(245,158,11,0.5)" : "rgba(59,130,246,0.5)"}`,
                                            background: "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.1), rgba(0,0,0,0.5))",
                                        }}
                                    >
                                        {selectedProfile === "CEO_SUMIT" ? "👑" : "🤝"}
                                    </div>
                                    <div className="text-center">
                                        <p className="text-white font-bold">{CREDENTIALS[selectedProfile].name}</p>
                                        <p className="text-xs mt-0.5" style={{ color: selectedProfile === "CEO_SUMIT" ? "#f59e0b" : "#3b82f6" }}>
                                            {selectedProfile === "CEO_SUMIT" ? "God Mode" : "Limited Mode"}
                                        </p>
                                    </div>
                                </motion.div>

                                <form onSubmit={handleLogin} className="w-full max-w-xs flex flex-col gap-3">
                                    <div className="relative">
                                        <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                                        <input
                                            type="password"
                                            value={pw}
                                            onChange={(e) => setPw(e.target.value)}
                                            placeholder="Enter password"
                                            className="w-full pl-9 pr-4 py-3 bg-white/5 border rounded-xl text-white placeholder-slate-500 text-sm outline-none transition-all"
                                            style={{ borderColor: pwErr ? "rgba(239,68,68,0.5)" : selectedProfile === "CEO_SUMIT" ? "rgba(245,158,11,0.3)" : "rgba(59,130,246,0.3)" }}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    {pwErr && (
                                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-red-400 text-xs text-center">
                                            {pwErr}
                                        </motion.p>
                                    )}
                                    <button
                                        type="submit"
                                        className="w-full py-3 rounded-xl text-white font-bold text-sm transition-all hover:scale-[1.03] hover:brightness-110"
                                        style={{ background: selectedProfile === "CEO_SUMIT" ? "linear-gradient(135deg,#f59e0b,#d97706)" : "linear-gradient(135deg,#3b82f6,#2563eb)", boxShadow: `0 0 20px ${selectedProfile === "CEO_SUMIT" ? "rgba(245,158,11,0.35)" : "rgba(59,130,246,0.35)"}` }}
                                    >
                                        Unlock Access →
                                    </button>
                                    <button type="button" onClick={() => setSelectedProfile(null)} className="text-slate-500 text-xs hover:text-slate-300 transition-colors text-center mt-1">
                                        ← Back to profiles
                                    </button>
                                </form>
                            </motion.div>
                        )}

                        {/* ══════════════════════════════════════════════════════ */}
                        {/* PHASE 3: MAIN DASHBOARD                               */}
                        {/* ══════════════════════════════════════════════════════ */}
                        {role && (
                            <motion.div
                                key="dashboard"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col flex-1 min-h-0 overflow-hidden"
                            >
                                {/* Header */}
                                <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0" style={{ borderColor }}>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: accentGradient, boxShadow: `0 0 20px ${accentGlow}` }}>
                                            {isCEO ? "👑" : "🤝"}
                                        </div>
                                        <div>
                                            <p className="text-white font-black text-base leading-tight">
                                                {isCEO ? "God Mode" : "Limited Mode"}
                                            </p>
                                            <p className="text-xs" style={{ color: accentColor }}>{authedName} · LabourConnect Admin</p>
                                        </div>
                                        {isCEO && (
                                            <div className="ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", color: "#f59e0b" }}>
                                                <Crown size={11} /> CEO
                                            </div>
                                        )}
                                        {!isCEO && (
                                            <div className="ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", color: "#3b82f6" }}>
                                                <Shield size={11} /> PARTNER
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isCEO && (
                                            <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all" style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)", color: "#f59e0b" }}>
                                                <Download size={12} /> Export
                                            </button>
                                        )}
                                        <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-all">
                                            <LogOut size={12} /> Logout
                                        </button>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex items-center gap-1 px-5 pt-3 pb-0 border-b flex-shrink-0" style={{ borderColor }}>
                                    {visibleTabs.map(({ id, icon: Icon, label }) => (
                                        <button
                                            key={id}
                                            onClick={() => setActiveTab(id)}
                                            className="relative flex items-center gap-1.5 px-4 py-2 rounded-t-lg text-xs font-semibold transition-all"
                                            style={{
                                                color: activeTab === id ? accentColor : "rgba(148,163,184,0.7)",
                                                background: activeTab === id ? `${accentColor}15` : "transparent",
                                                borderTop: activeTab === id ? `1px solid ${accentColor}50` : "1px solid transparent",
                                                borderLeft: activeTab === id ? `1px solid ${accentColor}30` : "1px solid transparent",
                                                borderRight: activeTab === id ? `1px solid ${accentColor}30` : "1px solid transparent",
                                            }}
                                        >
                                            <Icon size={13} /> {label}
                                            {activeTab === id && (
                                                <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: accentColor }} />
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {/* Tab content */}
                                <div className="flex-1 overflow-y-auto p-5" style={{ scrollbarWidth: "thin", scrollbarColor: `${accentColor}30 transparent` }}>
                                    <AnimatePresence mode="wait">

                                        {/* ── OVERVIEW TAB ───────────────────────────────── */}
                                        {activeTab === "overview" && (
                                            <motion.div key="overview" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                                                {/* Stat cards */}
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                    {[
                                                        { label: "Total Workers", value: workers.length, icon: Users, color: accentColor },
                                                        { label: "Today Joined", value: todayRegistrations, icon: Calendar, color: "#10b981" },
                                                        { label: "Active Agents", value: agentStats.filter(a => a.count > 0).length, icon: UserCheck, color: "#8b5cf6" },
                                                        { label: "With Phone", value: workers.filter(w => w.phone).length, icon: Phone, color: "#ec4899" },
                                                    ].map((stat, i) => (
                                                        <motion.div
                                                            key={stat.label}
                                                            initial={{ opacity: 0, scale: 0.88 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            transition={{ delay: i * 0.07 }}
                                                            className="p-4 rounded-2xl border"
                                                            style={{ border: `1px solid ${stat.color}25`, background: `linear-gradient(135deg,${stat.color}12,${stat.color}05)` }}
                                                        >
                                                            <stat.icon size={18} style={{ color: stat.color }} className="mb-2" />
                                                            <p className="text-3xl font-black text-white">{stat.value}</p>
                                                            <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
                                                        </motion.div>
                                                    ))}
                                                </div>

                                                {/* CEO-only: live visitor + traffic mini-preview */}
                                                {isCEO && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="p-4 rounded-2xl border" style={{ border: `1px solid ${accentColor}25`, background: `${accentColor}08` }}>
                                                            <div className="flex items-center justify-between mb-3">
                                                                <div className="flex items-center gap-2">
                                                                    <Radio size={14} style={{ color: accentColor }} />
                                                                    <p className="text-white font-bold text-sm">Live Visitors</p>
                                                                </div>
                                                                <span className="flex items-center gap-1 text-xs font-semibold text-green-400">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> LIVE
                                                                </span>
                                                            </div>
                                                            <p className="text-4xl font-black" style={{ color: accentColor }}>{liveVisitors}</p>
                                                            <p className="text-slate-500 text-xs mt-1">Active right now</p>
                                                        </div>
                                                        <div className="p-4 rounded-2xl border" style={{ border: `1px solid #8b5cf625`, background: "#8b5cf608" }}>
                                                            <div className="flex items-center gap-2 mb-3">
                                                                <Eye size={14} className="text-purple-400" />
                                                                <p className="text-white font-bold text-sm">Total Page Views</p>
                                                            </div>
                                                            <p className="text-4xl font-black text-purple-400">{totalPageViews.toLocaleString()}</p>
                                                            <p className="text-slate-500 text-xs mt-1">All time views</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Category Distribution */}
                                                <div className="p-4 rounded-2xl border" style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)" }}>
                                                    <div className="flex items-center gap-2 mb-4">
                                                        <PieChart size={14} className="text-slate-400" />
                                                        <p className="text-white font-bold text-sm">Category Distribution</p>
                                                    </div>
                                                    {categoryData.length > 0 ? (
                                                        <PieSlice slices={categoryData} />
                                                    ) : (
                                                        <p className="text-slate-600 text-xs text-center py-4">No worker data yet</p>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* ── WORKERS TAB ────────────────────────────────── */}
                                        {activeTab === "workers" && (
                                            <motion.div key="workers" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                                                <div className="overflow-x-auto rounded-xl border" style={{ borderColor }}>
                                                    <table className="w-full text-sm">
                                                        <thead>
                                                            <tr style={{ background: `${accentColor}08`, borderBottom: `1px solid ${borderColor}` }}>
                                                                {["Name", "Role", "Phone", "Rating", "Agent", "Registered"].map((h) => (
                                                                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap" style={{ color: accentColor }}>
                                                                        {h}
                                                                    </th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {workers.length === 0 ? (
                                                                <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No registered workers yet.</td></tr>
                                                            ) : (
                                                                [...workers].reverse().map((w, i) => (
                                                                    <motion.tr
                                                                        key={w.id}
                                                                        initial={{ opacity: 0, x: -10 }}
                                                                        animate={{ opacity: 1, x: 0 }}
                                                                        transition={{ delay: i * 0.04 }}
                                                                        className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                                                    >
                                                                        <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{w.name}</td>
                                                                        <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{w.role}</td>
                                                                        <td className="px-4 py-3 font-mono whitespace-nowrap">
                                                                            {w.phone ? (
                                                                                <span
                                                                                    className="px-2 py-0.5 rounded text-xs"
                                                                                    style={{
                                                                                        color: accentColor,
                                                                                        background: `${accentColor}15`,
                                                                                        border: `1px solid ${accentColor}30`,
                                                                                    }}
                                                                                >
                                                                                    {isCEO ? w.phone : maskPhone(w.phone)}
                                                                                </span>
                                                                            ) : <span className="text-slate-600 text-xs">—</span>}
                                                                        </td>
                                                                        <td className="px-4 py-3">
                                                                            <span className="flex items-center gap-1 text-yellow-400">
                                                                                <Star size={11} className="fill-yellow-400" /> {w.rating.toFixed(1)}
                                                                            </span>
                                                                        </td>
                                                                        <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                                                                            {w.agentName ? `${w.agentName} (${w.agentId})` : <span className="text-slate-600">Public</span>}
                                                                        </td>
                                                                        <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                                                                            {w.timestamp ? new Date(w.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—"}
                                                                        </td>
                                                                    </motion.tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                {!isCEO && (
                                                    <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-xl text-xs" style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)", color: "#60a5fa" }}>
                                                        <Lock size={11} /> Read-only mode · Phone numbers masked · Edit & Delete disabled
                                                    </div>
                                                )}
                                            </motion.div>
                                        )}

                                        {/* ── AGENTS TAB ─────────────────────────────────── */}
                                        {activeTab === "agents" && (
                                            <motion.div key="agents" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-3">
                                                {agentStats.map((agent, i) => (
                                                    <motion.div
                                                        key={agent.id}
                                                        initial={{ opacity: 0, x: -16 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: i * 0.07 }}
                                                        className="flex items-center justify-between p-4 rounded-xl border transition-all"
                                                        style={{ border: `1px solid ${accentColor}15`, background: `${accentColor}06` }}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${accentColor}20`, border: `1px solid ${accentColor}30` }}>
                                                                <Users size={16} style={{ color: accentColor }} />
                                                            </div>
                                                            <div>
                                                                <p className="text-white font-semibold text-sm">{agent.name}</p>
                                                                <p className="text-slate-500 text-xs font-mono">{agent.id}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-6 text-right">
                                                            <div>
                                                                <p className="text-green-400 font-black text-lg">{agent.today}</p>
                                                                <p className="text-slate-500 text-xs">Today</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-white font-black text-lg">{agent.count}</p>
                                                                <p className="text-slate-500 text-xs">Total</p>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                                {agentStats.length === 0 && <p className="text-slate-500 text-sm text-center py-8">No agent data yet.</p>}
                                            </motion.div>
                                        )}

                                        {/* ── TRAFFIC TAB (CEO ONLY) ──────────────────────── */}
                                        {activeTab === "traffic" && isCEO && (
                                            <motion.div key="traffic" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                                                <div className="grid grid-cols-2 gap-4">
                                                    {[
                                                        { label: "Live Visitors", val: liveVisitors, color: "#f59e0b", icon: Radio },
                                                        { label: "Total Page Views", val: totalPageViews.toLocaleString(), color: "#8b5cf6", icon: Eye },
                                                    ].map(({ label, val, color, icon: Icon }) => (
                                                        <div key={label} className="p-4 rounded-2xl border" style={{ border: `1px solid ${color}25`, background: `${color}08` }}>
                                                            <Icon size={16} style={{ color }} className="mb-2" />
                                                            <p className="text-3xl font-black" style={{ color }}>{val}</p>
                                                            <p className="text-slate-500 text-xs mt-1">{label}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="p-4 rounded-2xl border" style={{ border: `1px solid ${accentColor}20`, background: `${accentColor}05` }}>
                                                    <div className="flex items-center justify-between mb-4">
                                                        <p className="text-white font-bold text-sm flex items-center gap-2"><Activity size={14} style={{ color: accentColor }} /> 7-Day Traffic</p>
                                                        <span className="text-xs text-slate-500">Views / day</span>
                                                    </div>
                                                    <LineChart data={trafficData} color={accentColor} />
                                                    <div className="flex justify-between text-slate-600 text-xs mt-2">
                                                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => <span key={d}>{d}</span>)}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* ── REVENUE TAB (CEO ONLY) ──────────────────────── */}
                                        {activeTab === "revenue" && isCEO && (
                                            <motion.div key="revenue" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    {[
                                                        { label: "Ad Revenue (Est.)", val: `₹${adRevenue}`, sub: "from profile views", color: accentColor },
                                                        { label: "Ads Triggered", val: Math.floor(workers.length / adFrequency), sub: `every ${adFrequency} profiles`, color: "#10b981" },
                                                        { label: "Ad Frequency", val: `1 / ${adFrequency}`, sub: "set by slider below", color: "#8b5cf6" },
                                                    ].map(({ label, val, sub, color }) => (
                                                        <div key={label} className="p-4 rounded-2xl border" style={{ border: `1px solid ${color}25`, background: `${color}08` }}>
                                                            <DollarSign size={16} style={{ color }} className="mb-2" />
                                                            <p className="text-3xl font-black" style={{ color }}>{val}</p>
                                                            <p className="text-slate-400 text-xs mt-1 font-medium">{label}</p>
                                                            <p className="text-slate-600 text-xs">{sub}</p>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Ad Frequency Slider */}
                                                <div className="p-5 rounded-2xl border" style={{ border: `1px solid ${accentColor}25`, background: `${accentColor}06` }}>
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <Sliders size={15} style={{ color: accentColor }} />
                                                            <p className="text-white font-bold text-sm">Ad Frequency Control</p>
                                                        </div>
                                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: `${accentColor}20`, color: accentColor }}>
                                                            Every {adFrequency} profiles
                                                        </span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min={1}
                                                        max={15}
                                                        step={1}
                                                        value={adFrequency}
                                                        onChange={(e) => setAdFrequency(Number(e.target.value))}
                                                        className="w-full h-2 rounded-full outline-none appearance-none cursor-pointer"
                                                        style={{
                                                            background: `linear-gradient(to right, ${accentColor} ${(adFrequency / 15) * 100}%, rgba(255,255,255,0.1) ${(adFrequency / 15) * 100}%)`,
                                                        }}
                                                    />
                                                    <div className="flex justify-between text-slate-600 text-xs mt-2">
                                                        <span>1 (Aggressive)</span>
                                                        <span>5 (Balanced)</span>
                                                        <span>15 (Minimal)</span>
                                                    </div>
                                                </div>

                                                {/* Revenue chart */}
                                                <div className="p-4 rounded-2xl border" style={{ border: `1px solid ${accentColor}20`, background: `${accentColor}05` }}>
                                                    <p className="text-white font-bold text-sm flex items-center gap-2 mb-4">
                                                        <TrendingUp size={14} style={{ color: accentColor }} /> 7-Day Revenue Trend
                                                    </p>
                                                    <LineChart data={revenueData} color={accentColor} />
                                                    <div className="flex justify-between text-slate-600 text-xs mt-2">
                                                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => <span key={d}>{d}</span>)}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

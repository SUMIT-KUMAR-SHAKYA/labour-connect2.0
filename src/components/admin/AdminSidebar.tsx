"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    CalendarCheck,
    Users,
    ShieldAlert,
    X,
    Zap,
    MessageSquare,
} from "lucide-react";
export type AdminView = "overview" | "bookings" | "workers" | "support" | "blacklist";

interface AdminSidebarProps {
    activeView: AdminView;
    onNavigate: (view: AdminView) => void;
    isOpen: boolean;
    onClose: () => void;
}

const navItems: { id: AdminView; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: "overview",   label: "Overview",    icon: <LayoutDashboard size={18} /> },
    { id: "bookings",   label: "Bookings",    icon: <CalendarCheck size={18} /> },
    { id: "workers",    label: "Workers",     icon: <Users size={18} /> },
    { id: "support",    label: "Inbox",       icon: <MessageSquare size={18} /> },
    { id: "blacklist",  label: "Blacklist",   icon: <ShieldAlert size={18} />, badge: "🔴" },
];

function SidebarContent({ activeView, onNavigate }: Pick<AdminSidebarProps, "activeView" | "onNavigate">) {
    return (
        <div className="flex flex-col h-full">
            {/* Brand */}
            <div className="px-5 py-5 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-3">
                    <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                            background: "linear-gradient(135deg, #0d9488, #1d4ed8)",
                            boxShadow: "0 0 20px rgba(20,184,166,0.4)",
                        }}
                    >
                        <Zap size={16} className="text-white" />
                    </div>
                    <div>
                        <p className="text-white font-bold text-sm leading-tight">LabourConnect</p>
                        <p className="text-teal-400/70 text-[10px] font-medium tracking-wider uppercase">Admin Portal</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                <p className="text-[10px] text-slate-600 uppercase tracking-widest font-semibold px-2 mb-3">Navigation</p>
                {navItems.map((item) => {
                    const isActive = activeView === item.id;
                    return (
                        <motion.button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            whileHover={{ x: 2 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left"
                            style={{
                                background: isActive
                                    ? "linear-gradient(135deg, rgba(13,148,136,0.2), rgba(29,78,216,0.2))"
                                    : "transparent",
                                border: isActive ? "1px solid rgba(20,184,166,0.25)" : "1px solid transparent",
                                color: isActive ? "#2dd4bf" : "#94a3b8",
                            }}
                        >
                            <span style={{ color: isActive ? "#2dd4bf" : "#64748b" }}>{item.icon}</span>
                            <span className="flex-1">{item.label}</span>
                            {item.badge && <span className="text-xs">{item.badge}</span>}
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-pill"
                                    className="w-1.5 h-1.5 rounded-full bg-teal-400"
                                />
                            )}
                        </motion.button>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="px-5 py-4 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span>Supabase Connected</span>
                </div>
            </div>
        </div>
    );
}

export default function AdminSidebar({ activeView, onNavigate, isOpen, onClose }: AdminSidebarProps) {
    const sidebarStyle = {
        background: "rgba(8, 14, 36, 0.97)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
    };

    return (
        <>
            {/* Desktop sidebar */}
            <aside
                className="fixed top-0 left-0 h-full w-64 z-40 hidden md:flex flex-col"
                style={sidebarStyle}
            >
                <SidebarContent activeView={activeView} onNavigate={onNavigate} />
            </aside>

            {/* Mobile drawer */}
            <AnimatePresence>
                {isOpen && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="fixed top-0 left-0 h-full w-64 z-40 flex flex-col md:hidden"
                        style={sidebarStyle}
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                        >
                            <X size={16} />
                        </button>
                        <SidebarContent activeView={activeView} onNavigate={onNavigate} />
                    </motion.aside>
                )}
            </AnimatePresence>
        </>
    );
}

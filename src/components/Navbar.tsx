"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Menu, X, Zap, Bell, ArrowLeft, Globe, UserCircle, Briefcase } from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "sonner";
import { useRouter, usePathname } from "next/navigation";
import BackButton from "./BackButton";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";

interface NavbarProps {
    darkMode: boolean;
    toggleDark: () => void;
    onJoinNow: () => void;
    onPublicJoin?: () => void;
}

export default function Navbar({ darkMode, toggleDark, onJoinNow, onPublicJoin }: NavbarProps) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notifCount, setNotifCount] = useState(0);
    const router = useRouter();
    const pathname = usePathname();
    const { lang, openPopup, t } = useLanguage();
    const { user } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handler);

        // Realtime Bookings Listener for Demo
        const channel = supabase.channel('schema-db-changes')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'bookings' },
                (payload: any) => {
                    setNotifCount((prev) => prev + 1);
                    toast.success("New Booking Confirmed! 🎉", {
                        description: `${payload.new.customer_name} just booked a worker.`,
                    });
                }
            )
            .subscribe();

        return () => {
            window.removeEventListener("scroll", handler);
            supabase.removeChannel(channel);
        };
    }, []);

    const navLinks = [
        { label: t("nav_find_workers"), href: "/find-workers" },
        { label: t("nav_categories"), href: "/#categories" },
        { label: "Pricing", href: "/pricing" },
        { label: "Contact", href: "/contact" },
    ];


    return (
        <motion.header
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled 
                ? "bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-border shadow-sm py-2" 
                : "bg-transparent py-4"
            }`}
        >
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Logo & Back */}
                <div className="flex items-center gap-4">
                    {pathname !== "/" && <BackButton />}
                    <a href="/" className="flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-700 via-blue-600 to-teal-500 text-white font-black text-xl transition-all duration-300 group-hover:scale-110 shadow-[0_8px_16px_rgba(37,99,235,0.3)] group-hover:shadow-primary/40 relative overflow-hidden border border-white/20">
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="drop-shadow-md">LC</span>
                        </div>
                        <span className="font-black text-2xl tracking-tighter text-foreground">
                            Labour<span className="text-primary">Connect</span>
                        </span>
                    </a>
                </div>

                {/* Desktop Nav */}
                <div className="hidden lg:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest px-2"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-4">
                    {/* Language Trigger */}
                    <button
                        onClick={openPopup}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/50 hover:bg-muted text-foreground transition-all border border-border/50"
                    >
                        <Globe size={18} className="text-primary" />
                        <span className="text-[10px] font-black uppercase tracking-widest hidden md:inline">{lang}</span>
                    </button>

                    <button
                        onClick={toggleDark}
                        className="p-2.5 rounded-xl bg-muted/50 hover:bg-muted text-foreground transition-all border border-border/50"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {/* User Profile Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10 hover:bg-primary/20 text-primary transition-all border border-primary/20"
                        >
                            <UserCircle size={24} />
                        </button>
                        <AnimatePresence>
                            {dropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-3 w-64 bg-white dark:bg-slate-900 border border-border rounded-2xl shadow-2xl p-2 z-[60] overflow-hidden"
                                >
                                    <div className="px-4 py-3 border-b border-border mb-1">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Signed In As</p>
                                        <p className="text-sm font-bold text-foreground truncate">{user?.email || "Guest User"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <a 
                                            href="/profile/customer" 
                                            className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-foreground hover:bg-primary/5 hover:text-primary rounded-xl transition-all"
                                        >
                                            <UserCircle size={18} className="text-slate-500" />
                                            Customer Dashboard
                                        </a>
                                        <a 
                                            href="/profile/worker" 
                                            className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-foreground hover:bg-blue-500/10 hover:text-blue-500 rounded-xl transition-all border border-dashed border-blue-500/20"
                                        >
                                            <Briefcase size={18} className="text-blue-500" />
                                            Worker Terminal
                                        </a>
                                    </div>
                                    <button
                                        onClick={() => supabase.auth.signOut()}
                                        className="w-full mt-1 flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all"
                                    >
                                        Log Out
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Join Button */}
                    <button
                        onClick={onJoinNow}
                        className="hidden sm:flex items-center gap-2 btn-shimmer px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-900 shadow-xl shadow-primary/20"
                    >
                        <Zap size={14} fill="currentColor" />
                        {t("join_now")}
                    </button>

                    {/* Mobile Toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden p-2.5 rounded-xl bg-muted/50 hover:bg-muted text-foreground transition-all border border-border/50"
                    >
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Nav */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-card border-t border-border overflow-hidden"
                    >
                        <div className="px-4 py-8 flex flex-col gap-4">
                            {navLinks.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className="text-xl font-bold text-foreground py-2 px-4 hover:bg-primary/5 rounded-xl transition-all"
                                >
                                    {link.label}
                                </a>
                            ))}
                            <button
                                onClick={() => { setMobileOpen(false); openPopup(); }}
                                className="w-full flex items-center justify-center gap-3 bg-muted py-4 rounded-2xl font-black uppercase tracking-widest"
                            >
                                <Globe size={20} /> {t("nav_change_lang")}
                            </button>
                            <button
                                onClick={() => { setMobileOpen(false); onJoinNow(); }}
                                className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20 mt-2"
                            >
                                {t("nav_get_started")}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}

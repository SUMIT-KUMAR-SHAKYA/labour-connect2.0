"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Menu, X, Zap, Bell } from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "sonner";

interface NavbarProps {
    darkMode: boolean;
    toggleDark: () => void;
    onJoinNow: () => void;
    onPublicJoin?: () => void;
}

export default function Navbar({ darkMode, toggleDark, onJoinNow, onPublicJoin }: NavbarProps) {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [notifCount, setNotifCount] = useState(0);

    useEffect(() => {
        setMounted(true);
        const handler = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", handler);

        // Realtime Bookings Listener
        const audioUrl = "https://actions.google.com/sounds/v1/ui/message_notification.ogg";
        let dingSound: HTMLAudioElement | null = null;
        if (typeof window !== "undefined") {
            dingSound = new Audio(audioUrl);
            dingSound.volume = 0.5;
        }

        const channel = supabase.channel('schema-db-changes')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'bookings' },
                (payload: any) => {
                    console.log("Realtime payload received from Supabase:", payload);
                    setNotifCount((prev) => prev + 1);
                    
                    // Attempt to play sound
                    dingSound?.play().catch((e) => console.log("Audio autoplay blocked by browser", e));
                    
                    // Show glorious toast
                    toast.success("New Booking Confirmed! 🎉", {
                        description: `${payload.new.customer_name} just booked a worker for ₹${payload.new.amount}.`,
                        style: { background: "rgba(15, 23, 42, 0.95)", border: "1px solid rgba(20, 184, 166, 0.3)" },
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
        { label: "Find Workers", href: "#workers" },
        { label: "Categories", href: "#categories" },
        { label: "How It Works", href: "#how-it-works" },
    ];

    const bg = darkMode
        ? scrolled ? "glass border-b border-teal-500/10" : "bg-transparent"
        : scrolled ? "glass-light border-b border-teal-500/10" : "bg-transparent";

    return (
        <motion.header
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${bg}`}
        >
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Logo */}
                <a href="#" className="flex items-center gap-2 group">
                    <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-black text-sm transition-all duration-300 group-hover:scale-105"
                        style={{
                            background: "linear-gradient(135deg, #1d4ed8, #0284c7)",
                            boxShadow: "0 0 15px rgba(59,130,246,0.5)",
                        }}
                    >
                        LC
                    </div>
                    <span className={`font-bold text-lg tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}>
                        Labour<span className="gradient-text">Connect</span>
                    </span>
                </a>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-6">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className={`text-sm font-medium transition-colors duration-200 hover:text-teal-400 ${darkMode ? "text-slate-300" : "text-slate-600"
                                }`}
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Right Side */}
                <div className="flex items-center gap-3">
                    {/* Bell Notification */}
                    {mounted && (
                        <button
                            className={`relative w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105 ${darkMode
                                ? "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                                : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                                }`}
                            onClick={() => setNotifCount(0)}
                        >
                            <Bell size={16} />
                            <AnimatePresence>
                                {notifCount > 0 && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-lg shadow-red-500/40"
                                    >
                                        {notifCount > 9 ? "9+" : notifCount}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </button>
                    )}

                    {/* Theme Toggle */}
                    {mounted && (
                        <button
                            onClick={toggleDark}
                            aria-label="Toggle theme"
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105 ${darkMode
                                ? "bg-white/10 hover:bg-white/20 text-yellow-300"
                                : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                                }`}
                        >
                            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                    )}

                    {/* Join Now Button */}
                    <button
                        onClick={onJoinNow}
                        className="hidden md:flex items-center gap-2 btn-shimmer px-4 py-2 rounded-lg text-white text-sm font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg"
                        style={{ boxShadow: "0 0 15px rgba(59,130,246,0.4)" }}
                    >
                        <Zap size={14} />
                        Join Now
                    </button>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className={`md:hidden w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${darkMode ? "bg-white/10 text-white" : "bg-slate-100 text-slate-700"
                            }`}
                        aria-label="Toggle mobile menu"
                    >
                        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`md:hidden overflow-hidden ${darkMode ? "glass border-t border-white/10" : "glass-light border-t border-slate-200"}`}
                    >
                        <div className="px-4 py-4 flex flex-col gap-3">
                            {navLinks.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`text-sm font-medium py-2 transition-colors hover:text-teal-400 ${darkMode ? "text-slate-300" : "text-slate-600"
                                        }`}
                                >
                                    {link.label}
                                </a>
                            ))}
                            <button
                                onClick={() => { setMobileOpen(false); (onPublicJoin ?? onJoinNow)(); }}
                                className="btn-shimmer px-4 py-2.5 rounded-lg text-white text-sm font-semibold text-center mt-2"
                            >
                                Join Now
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    );
}

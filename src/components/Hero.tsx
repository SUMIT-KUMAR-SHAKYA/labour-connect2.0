"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Search, MapPin, Shield } from "lucide-react";

interface HeroProps {
    darkMode: boolean;
    onJoinNow: () => void;
}

const stats = [
    { label: "Verified Workers", value: "50K+", icon: Shield },
    { label: "Cities Covered", value: "120+", icon: MapPin },
    { label: "Jobs Completed", value: "2M+", icon: CheckCircle },
];

const floatingBadges = [
    { text: "⭐ Top Rated", delay: 0 },
    { text: "✅ Background Verified", delay: 0.3 },
    { text: "⚡ Instant Booking", delay: 0.6 },
];

export default function Hero({ darkMode, onJoinNow }: HeroProps) {
    return (
        <section
            id="hero"
            className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-16 overflow-hidden"
            style={{ background: darkMode ? "#020617" : "#f8fafc" }}
        >
            {/* Background gradient blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
                    style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }}
                />
                <div
                    className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15"
                    style={{ background: "radial-gradient(circle, #14b8a6, transparent)" }}
                />
                {darkMode && <div className="absolute inset-0 teal-grid opacity-30" />}
            </div>

            {/* Floating Badges */}
            <div className="relative z-10 flex flex-wrap gap-3 justify-center mb-8">
                {floatingBadges.map((badge, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + badge.delay, duration: 0.5 }}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium border ${darkMode
                            ? "bg-white/5 border-white/10 text-white/80"
                            : "bg-white border-slate-200 text-slate-600 shadow-sm"
                            }`}
                    >
                        {badge.text}
                    </motion.div>
                ))}
            </div>

            {/* Main Heading */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                className="relative z-10 text-center max-w-5xl mx-auto"
            >
                <h1 className={`text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-tight mb-6 ${darkMode ? "text-white" : "text-slate-900"}`}>
                    Hire Trusted
                    <br />
                    <span className="gradient-text text-glow-teal">Local Talent</span>
                </h1>
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className={`text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-10 ${darkMode ? "text-slate-400" : "text-slate-600"}`}
                >
                    Connect with verified local professionals instantly.
                    From construction to carpentry — find the right worker
                    for any job, anytime, anywhere.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                >
                    <a
                        href="#workers"
                        className="flex items-center gap-2 btn-shimmer px-8 py-3.5 rounded-xl text-white font-semibold text-base transition-all hover:scale-105 hover:shadow-xl group"
                        style={{ boxShadow: "0 0 25px rgba(59,130,246,0.4)" }}
                    >
                        <Search size={18} />
                        Find Workers
                        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </a>
                    <button
                        onClick={onJoinNow}
                        className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-base border-2 border-teal-500/50 transition-all hover:scale-105 hover:border-teal-400 ${darkMode ? "text-teal-400 hover:bg-teal-400/10" : "text-teal-600 hover:bg-teal-50"
                            }`}
                    >
                        Register as Worker
                    </button>
                </motion.div>
            </motion.div>

            {/* Search Bar */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.6 }}
                className="relative z-10 w-full max-w-2xl mt-12"
            >
                <div className={`flex items-center gap-2 rounded-2xl p-2 ${darkMode ? "glass border border-white/10" : "bg-white shadow-xl border border-slate-200"}`}>
                    <Search className="ml-3 text-teal-400 shrink-0" size={20} />
                    <input
                        type="text"
                        placeholder="Search for painters, plumbers, electricians..."
                        className={`flex-1 bg-transparent outline-none text-sm py-2 px-2 ${darkMode ? "text-white placeholder-slate-500" : "text-slate-800 placeholder-slate-400"}`}
                    />
                    <button className="btn-shimmer px-5 py-2.5 rounded-xl text-white text-sm font-semibold shrink-0 hover:scale-105 transition-transform">
                        Search
                    </button>
                </div>
            </motion.div>

            {/* Stats */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
                className="relative z-10 mt-16 grid grid-cols-3 gap-8 max-w-xl w-full"
            >
                {stats.map((stat, i) => (
                    <div key={i} className="flex flex-col items-center text-center">
                        <stat.icon className="text-teal-400 mb-2" size={20} />
                        <span className={`text-2xl md:text-3xl font-black ${darkMode ? "text-white" : "text-slate-900"}`}>
                            {stat.value}
                        </span>
                        <span className={`text-xs mt-1 ${darkMode ? "text-slate-500" : "text-slate-500"}`}>
                            {stat.label}
                        </span>
                    </div>
                ))}
            </motion.div>

            {/* Scroll indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
            >
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-6 h-10 rounded-full border-2 border-teal-500/40 flex items-start justify-center p-1.5"
                >
                    <div className="w-1 h-2 rounded-full bg-teal-400" />
                </motion.div>
            </motion.div>
        </section>
    );
}

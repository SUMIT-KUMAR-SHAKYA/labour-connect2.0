"use client";

import { motion } from "framer-motion";
import { Hammer, Zap, Shield, Clock, Star, ArrowRight } from "lucide-react";

interface CategoriesProps {
    darkMode: boolean;
}

const CATEGORIES = [
    { icon: Zap, label: "Electricians", count: "8.4K+", color: "from-yellow-500/20 to-orange-500/20", border: "border-yellow-500/30", iconColor: "text-yellow-400" },
    { icon: Hammer, label: "Carpenters", count: "6.2K+", color: "from-amber-500/20 to-yellow-500/20", border: "border-amber-500/30", iconColor: "text-amber-400" },
    { icon: Shield, label: "Plumbers", count: "7.1K+", color: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/30", iconColor: "text-blue-400" },
    { icon: Star, label: "Painters", count: "5.5K+", color: "from-purple-500/20 to-pink-500/20", border: "border-purple-500/30", iconColor: "text-purple-400" },
    { icon: Clock, label: "AC Techs", count: "4.8K+", color: "from-teal-500/20 to-green-500/20", border: "border-teal-500/30", iconColor: "text-teal-400" },
    { icon: ArrowRight, label: "View All", count: "50K+", color: "from-slate-500/20 to-zinc-500/20", border: "border-slate-500/30", iconColor: "text-slate-400" },
];

const HOW_IT_WORKS = [
    { step: "01", title: "Search", desc: "Browse verified workers in your area by category, skill, or rating.", color: "text-blue-400" },
    { step: "02", title: "Book", desc: "Instantly book a professional at a time that works for you.", color: "text-teal-400" },
    { step: "03", title: "Get It Done", desc: "Your worker arrives on time. Rate and review after completion.", color: "text-green-400" },
];

export default function Categories({ darkMode }: CategoriesProps) {
    return (
        <>
            {/* Categories Section */}
            <section
                id="categories"
                className="py-24 px-4"
                style={{ background: darkMode ? "#030f1e" : "#f1f5f9" }}
            >
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-6xl mx-auto"
                >
                    <div className="text-center mb-12">
                        <p className="text-teal-400 text-sm font-semibold tracking-widest uppercase mb-3">Browse By Skill</p>
                        <h2 className={`text-4xl md:text-5xl font-black mb-4 ${darkMode ? "text-white" : "text-slate-900"}`}>
                            Top <span className="gradient-text">Categories</span>
                        </h2>
                        <p className={`text-base max-w-xl mx-auto ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Find the right professional for every type of job.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {CATEGORIES.map((cat, i) => (
                            <motion.div
                                key={cat.label}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08, duration: 0.4 }}
                                whileHover={{ y: -6, scale: 1.03 }}
                                className={`group relative p-5 rounded-2xl border cursor-pointer transition-all duration-300 bg-gradient-to-br ${cat.color} ${cat.border} ${darkMode ? "" : "bg-white"}`}
                                style={{ boxShadow: darkMode ? "0 4px 20px rgba(0,0,0,0.4)" : "0 4px 20px rgba(0,0,0,0.08)" }}
                            >
                                <cat.icon className={`${cat.iconColor} mb-3 group-hover:scale-110 transition-transform`} size={24} />
                                <p className={`font-semibold text-sm ${darkMode ? "text-white" : "text-slate-800"}`}>{cat.label}</p>
                                <p className={`text-xs mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{cat.count} workers</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* How It Works */}
            <section
                id="how-it-works"
                className="py-24 px-4"
                style={{ background: darkMode ? "#020617" : "#ffffff" }}
            >
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-4xl mx-auto text-center"
                >
                    <p className="text-teal-400 text-sm font-semibold tracking-widest uppercase mb-3">Simple Process</p>
                    <h2 className={`text-4xl md:text-5xl font-black mb-14 ${darkMode ? "text-white" : "text-slate-900"}`}>
                        How It <span className="gradient-text">Works</span>
                    </h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        {HOW_IT_WORKS.map((step, i) => (
                            <motion.div
                                key={step.step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15, duration: 0.5 }}
                                className="relative"
                            >
                                {/* Connector line */}
                                {i < 2 && (
                                    <div className="hidden md:block absolute top-10 left-full w-full h-px z-0" style={{ background: "linear-gradient(to right, rgba(20,184,166,0.4), transparent)" }} />
                                )}
                                <div
                                    className={`relative z-10 p-6 rounded-2xl border ${darkMode
                                            ? "bg-white/5 border-white/10 hover:border-teal-500/30"
                                            : "bg-slate-50 border-slate-200 hover:border-teal-300"
                                        } transition-all duration-300 hover:-translate-y-2`}
                                >
                                    <div className={`text-5xl font-black mb-4 ${step.color} opacity-60`}>{step.step}</div>
                                    <h3 className={`text-lg font-bold mb-2 ${darkMode ? "text-white" : "text-slate-900"}`}>{step.title}</h3>
                                    <p className={`text-sm leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{step.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>
        </>
    );
}

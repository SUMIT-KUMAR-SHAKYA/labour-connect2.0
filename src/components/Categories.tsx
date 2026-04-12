"use client";

import { motion } from "framer-motion";
import { Hammer, Zap, Shield, Star, ArrowRight, Paintbrush, Construction, Brush, Search, Phone, CheckCircle } from "lucide-react";

interface CategoriesProps {
    darkMode: boolean;
}

const CATEGORIES = [
    { icon: Zap, label: "Electricians", count: "8.4K+", color: "from-yellow-400/10 to-orange-400/10", border: "border-yellow-400/20", iconColor: "text-yellow-500" },
    { icon: Paintbrush, label: "Painters", count: "5.5K+", color: "from-blue-400/10 to-indigo-400/10", border: "border-blue-400/20", iconColor: "text-blue-500" },
    { icon: Shield, label: "Plumbers", count: "7.1K+", color: "from-cyan-400/10 to-teal-400/10", border: "border-cyan-400/20", iconColor: "text-cyan-500" },
    { icon: Hammer, label: "Carpenters", count: "6.2K+", color: "from-amber-400/10 to-orange-400/10", border: "border-amber-400/20", iconColor: "text-amber-500" },
    { icon: Construction, label: "Masons", count: "4.8K+", color: "from-slate-400/10 to-gray-400/10", border: "border-slate-400/20", iconColor: "text-slate-500" },
    { icon: Brush, label: "AC Techs", count: "3.9K+", color: "from-teal-400/10 to-green-400/10", border: "border-teal-400/20", iconColor: "text-teal-500" },
];

const HOW_IT_WORKS = [
    { step: "01", icon: Search, title: "Search", desc: "Browse verified workers in your area by category, skill, or rating.", color: "text-blue-500" },
    { step: "02", icon: Phone, title: "Connect", desc: "Instantly connect and communicate with a professional for your needs.", color: "text-teal-500" },
    { step: "03", icon: CheckCircle, title: "Hire", desc: "Hire the worker, get the job done, and leave a review.", color: "text-indigo-500" },
];

export default function Categories({ darkMode }: CategoriesProps) {
    return (
        <div className="bg-background">
            {/* Categories Section */}
            <section
                id="categories"
                className="py-24 px-4"
            >
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-7xl mx-auto"
                >
                    <div className="text-center mb-16">
                        <p className="text-primary text-sm font-bold tracking-widest uppercase mb-3">Browse By Skill</p>
                        <h2 className="text-4xl md:text-5xl font-black mb-4 text-foreground">
                            Top <span className="gradient-text">Categories</span>
                        </h2>
                        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                            Connect with verified professionals across all major service categories.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {CATEGORIES.map((cat, i) => (
                            <motion.div
                                key={cat.label}
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.4 }}
                                whileHover={{ y: -5 }}
                                className={`group relative p-8 rounded-3xl border transition-all duration-300 bg-gradient-to-br ${cat.color} ${cat.border} hover:shadow-xl hover:shadow-primary/5`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className={`p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm ${cat.iconColor}`}>
                                        <cat.icon size={32} />
                                    </div>
                                    <span className="text-2xl font-black text-foreground/10 group-hover:text-foreground/20 transition-colors">
                                        {cat.count}
                                    </span>
                                </div>
                                <div className="mt-6">
                                    <h3 className="text-2xl font-bold text-foreground mb-1">{cat.label}</h3>
                                    <p className="text-muted-foreground">Verified Local Workers</p>
                                </div>
                                <div className="mt-6 flex items-center text-primary font-bold gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <span>Explore</span>
                                    <ArrowRight size={16} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* How It Works */}
            <section
                id="how-it-works"
                className="py-24 px-4 bg-muted/30"
            >
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-6xl mx-auto"
                >
                    <div className="text-center mb-20">
                        <p className="text-primary text-sm font-bold tracking-widest uppercase mb-3">Seamless Process</p>
                        <h2 className="text-4xl md:text-5xl font-black mb-4 text-foreground">
                            How It <span className="gradient-text">Works</span>
                        </h2>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-12 relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden lg:block absolute top-[100px] left-[15%] right-[15%] h-1 bg-gradient-to-r from-blue-500/20 via-teal-500/20 to-indigo-500/20 rounded-full" />
                        
                        {HOW_IT_WORKS.map((step, i) => (
                            <motion.div
                                key={step.step}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.2, duration: 0.5 }}
                                className="relative z-10 flex flex-col items-center text-center"
                            >
                                <div className={`relative w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black mb-8 shadow-2xl ${
                                    i === 0 ? "bg-blue-600 shadow-blue-500/20" : 
                                    i === 1 ? "bg-teal-500 shadow-teal-500/20" : 
                                    "bg-indigo-600 shadow-indigo-500/20"
                                } text-white`}>
                                    {step.step}
                                    <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center text-primary shadow-lg border-2 border-primary/20">
                                        <step.icon size={14} />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-foreground">{step.title}</h3>
                                <p className="text-muted-foreground leading-relaxed text-lg px-4">
                                    {step.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </section>
        </div>
    );
}

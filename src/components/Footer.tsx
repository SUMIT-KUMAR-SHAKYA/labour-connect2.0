"use client";

import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Mail, Zap } from "lucide-react";

interface FooterProps {
    darkMode: boolean;
    onAdminClick?: () => void;
}

const FOOTER_LINKS = {
    Platform: ["Find Workers", "Categories", "How It Works", "Pricing"],
    Company: ["About Us", "Careers", "Blog", "Press"],
    Support: ["Help Center", "Safety", "Terms", "Privacy"],
};

export default function Footer({ darkMode, onAdminClick }: FooterProps) {
    return (
        <footer
            style={{ background: darkMode ? "#010b14" : "#0f172a" }}
            className="pt-20 pb-8 px-4"
        >
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
                    {/* Brand */}
                    <div className="col-span-2">
                        <a href="#" className="flex items-center gap-2 mb-4 group w-fit">
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm transition-all hover:scale-105"
                                style={{
                                    background: "linear-gradient(135deg, #1d4ed8, #0284c7)",
                                    boxShadow: "0 0 20px rgba(59,130,246,0.5)",
                                }}
                            >
                                LC
                            </div>
                            <span className="font-bold text-xl text-white">
                                Labour<span className="gradient-text">Connect</span>
                            </span>
                        </a>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                            Connecting skilled local workers with people who need them. Fast, reliable, and verified professionals at your fingertips.
                        </p>
                        <div className="flex items-center gap-3 mt-6">
                            {[Github, Twitter, Linkedin, Mail].map((Icon, i) => (
                                <motion.a
                                    key={i}
                                    href="#"
                                    whileHover={{ y: -3, scale: 1.1 }}
                                    className="w-9 h-9 rounded-lg bg-white/5 hover:bg-teal-500/20 border border-white/10 hover:border-teal-500/30 flex items-center justify-center text-slate-400 hover:text-teal-400 transition-colors"
                                >
                                    <Icon size={16} />
                                </motion.a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    {Object.entries(FOOTER_LINKS).map(([category, links]) => (
                        <div key={category}>
                            <p className="text-white font-semibold text-sm mb-4">{category}</p>
                            <ul className="flex flex-col gap-2.5">
                                {links.map((link) => (
                                    <li key={link}>
                                        <a
                                            href="#"
                                            className="text-slate-400 hover:text-teal-400 text-sm transition-colors duration-200"
                                        >
                                            {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* CTA Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="rounded-2xl p-8 mb-12 text-center"
                    style={{
                        background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(20,184,166,0.15))",
                        border: "1px solid rgba(20,184,166,0.2)",
                    }}
                >
                    <h3 className="text-2xl font-black text-white mb-2">
                        Ready to find your next worker?
                    </h3>
                    <p className="text-slate-400 text-sm mb-6">
                        Join 50,000+ satisfied customers who found their perfect match.
                    </p>
                    <a
                        href="#workers"
                        className="inline-flex items-center gap-2 btn-shimmer px-6 py-3 rounded-xl text-white font-semibold text-sm hover:scale-105 transition-transform"
                        style={{ boxShadow: "0 0 20px rgba(59,130,246,0.3)" }}
                    >
                        <Zap size={16} />
                        Get Started Free
                    </a>
                </motion.div>

                {/* Bottom Bar */}
                <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-xs">
                    <p>© 2026 LabourConnect. All rights reserved.</p>
                    <div className="flex items-center gap-1">
                        <span>Made with</span>
                        <span className="text-red-400">♥</span>
                        <span>for local workers everywhere</span>
                    </div>
                    {/* Hidden admin link — not obvious to public users */}
                    <button
                        onClick={onAdminClick}
                        className="opacity-0 hover:opacity-30 text-slate-600 text-[10px] transition-opacity duration-500 select-none"
                        title="Admin"
                        aria-label="Admin access"
                    >
                        ·
                    </button>
                </div>
            </div>
        </footer>
    );
}

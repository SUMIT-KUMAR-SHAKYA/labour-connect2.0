"use client";

import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
const DarkVeil = dynamic(() => import("./DarkVeil"), { ssr: false });
import { useLanguage } from "@/context/LanguageContext";

interface HeroProps {
    darkMode: boolean; // Kept for interface compatibility but ignored
    onJoinNow: () => void;
}

export default function Hero({ onJoinNow }: HeroProps) {
    const router = useRouter();
    const { t } = useLanguage();
    const [searchQuery, setSearchQuery] = useState("");

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/find-workers?query=${encodeURIComponent(searchQuery.trim())}`);
        }
    };


    return (
        <section
            id="hero"
            className="relative z-0 min-h-[85vh] flex flex-col items-center justify-center px-4 pt-20 overflow-hidden bg-background"
        >
            {/* DarkVeil Background effect - forced directly behind entirely (-1) */}
            <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-40 z-[-1]">
                <DarkVeil
                    hueShift={280}
                    noiseIntensity={0.05}
                    scanlineIntensity={0.1}
                    speed={0.5}
                    scanlineFrequency={0.0}
                    warpAmount={0.2}
                />
            </div>

            {/* Clean Background with slight gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/90 opacity-100 pointer-events-none z-0" />

            {/* Main Heading */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative z-50 text-center max-w-4xl mx-auto flex flex-col items-center justify-center pointer-events-auto"
            >
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight mb-8 text-foreground flex flex-col gap-3 md:gap-4">
                    <span>{t('hero_heading_1')}</span>
                    <span className="text-black dark:text-white">{t('hero_heading_2')}</span>
                </h1>
                <p className="text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-10 text-muted-foreground">
                    Connect with verified local professionals instantly.
                    From construction to carpentry — find the right worker
                    for any job, anytime, anywhere.
                </p>

                {/* Search Bar - Large, Centered and Shadowed */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="w-full max-w-2xl mx-auto mb-10 relative z-50 pointer-events-auto"
                >
                    <form 
                        onSubmit={handleSearchSubmit} 
                        className="flex items-center bg-card border border-border rounded-full px-6 py-4 shadow-lg focus-within:ring-4 focus-within:ring-blue-500/20 transition-all hover:shadow-xl"
                    >
                        <Search className="text-muted-foreground shrink-0 mr-3" size={24} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search painters, plumbers, electricians..."
                            className="flex-1 bg-transparent border-none outline-none text-foreground text-lg placeholder-muted-foreground"
                        />
                        <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full text-base font-semibold shadow-md transition-colors ml-2 hidden sm:block">
                            Search
                        </button>
                    </form>
                </motion.div>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center relative z-50 pointer-events-auto mb-16"
                >
                    <Link
                        href="/find-workers"
                        className="flex items-center justify-center gap-2 bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-900 px-8 py-3.5 rounded-xl font-bold text-base transition-all hover:scale-[1.02] shadow-xl shadow-primary/20"
                    >
                        <Search size={18} />
                        {t('find_workers')}
                        <ArrowRight size={16} />
                    </Link>
                    <button
                        onClick={onJoinNow}
                        className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-base border-2 border-border bg-card text-foreground transition-all hover:border-slate-300 hover:bg-muted"
                    >
                        {t('register_worker')}
                    </button>
                </motion.div>


            </motion.div>
        </section>
    );
}

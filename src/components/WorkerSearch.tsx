"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, UserCircle, MapPin, Star, Calendar, Flag } from "lucide-react";
import { supabase } from "../supabaseClient";
import { Worker } from "./WorkerMarquee";

interface WorkerSearchProps {
    onSelectWorker: (worker: Worker) => void;
    onSupportWorker?: (worker: Worker) => void;
}

export default function WorkerSearch({ onSelectWorker, onSupportWorker }: WorkerSearchProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Debounce search
    useEffect(() => {
        if (!query.trim()) {
            setResults([]);
            setLoading(false);
            return;
        }

        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                // Query the 'workers' table using ILIKE for case-insensitive partial match
                // Also only query active workers
                const { data, error } = await supabase
                    .from("workers")
                    .select("*")
                    .ilike("name", `%${query.trim()}%`)
                    .eq("is_active", true)
                    .limit(5);

                if (error) {
                    console.error("Search error:", error);
                } else {
                    setResults(data || []);
                }
            } catch (err) {
                console.error("Search fetch failed:", err);
            } finally {
                setLoading(false);
            }
        }, 300); // 300ms debounce

        return () => clearTimeout(timer);
    }, [query]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (dbWorker: any) => {
        // Map Supabase worker format to existing Worker interface
        const mappedWorker: Worker = {
            id: dbWorker.id,
            name: dbWorker.name,
            role: dbWorker.category || "General Worker",
            rating: dbWorker.rating || 4.5,
            reviews: dbWorker.reviews_count || Math.floor(Math.random() * 50) + 1,
            tag: "🔎 Searched",
            phone: dbWorker.phone,
            agentId: dbWorker.agent_id,
            agentName: dbWorker.agent_name,
        };

        setQuery("");
        setShowDropdown(false);
        onSelectWorker(mappedWorker);
    };

    const handleSupportClick = (e: React.MouseEvent, dbWorker: any) => {
        e.stopPropagation();
        onSupportWorker?.({
            id: dbWorker.id,
            name: dbWorker.name,
            role: dbWorker.category || "General Worker",
            rating: dbWorker.rating || 4.5,
            reviews: Math.floor(Math.random() * 80) + 10,
            tag: "✅ Verified",
            phone: dbWorker.phone,
            agentId: dbWorker.agent_id,
            agentName: dbWorker.agent_name,
        });
        setShowDropdown(false);
    };

    return (
        <div className="relative w-full max-w-xl mx-auto z-[50]" ref={containerRef}>
            <div
                className="relative flex items-center bg-white border border-white/20 rounded-full px-5 py-3.5 transition-all duration-300 focus-within:ring-2 focus-within:ring-teal-500/50 shadow-xl"
                style={{
                    background: "rgba(15, 23, 42, 0.6)",
                    backdropFilter: "blur(12px)",
                    boxShadow: "0 10px 40px rgba(0, 0, 0, 0.3)"
                }}
            >
                <Search className="text-teal-400 mr-3 shrink-0" size={20} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Search by worker name..."
                    className="w-full bg-transparent text-white text-[15px] placeholder-slate-400 outline-none"
                    style={{ colorScheme: "dark" }}
                />
                {loading && (
                    <Loader2 className="animate-spin text-teal-400 ml-3 shrink-0" size={18} />
                )}
            </div>

            <AnimatePresence>
                {showDropdown && query.trim() && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-[calc(100%+12px)] left-0 w-full bg-slate-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
                        style={{ backdropFilter: "blur(20px)", background: "rgba(2, 6, 23, 0.95)" }}
                    >
                        {loading ? (
                            <ul className="max-h-[320px] overflow-hidden">
                                {[1, 2, 3].map((i) => (
                                    <li key={i} className="flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-b-0 animate-pulse">
                                        <div className="w-10 h-10 rounded-full bg-slate-700/40 shrink-0" />
                                        <div className="flex-1 min-w-0 py-1">
                                            <div className="h-3.5 bg-slate-700/50 rounded w-1/3 mb-2" />
                                            <div className="h-2.5 bg-slate-700/30 rounded w-1/4" />
                                        </div>
                                        <div className="w-8 h-4 bg-slate-700/40 rounded shrink-0" />
                                    </li>
                                ))}
                            </ul>
                        ) : results.length === 0 ? (
                            <div className="p-6 text-center text-slate-400 text-sm">
                                No workers found matching "<span className="text-white font-medium">{query}</span>"
                            </div>
                        ) : (
                            <ul className="max-h-[320px] overflow-y-auto custom-scrollbar">
                                {results.map((worker) => (
                                    <li key={worker.id}>
                                        <div className="w-full flex items-center justify-between gap-4 px-5 py-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0 text-left">
                                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500/20 to-blue-500/20 border border-teal-500/30 flex items-center justify-center shrink-0">
                                                    <UserCircle className="text-teal-400" size={20} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-white text-sm font-bold truncate">{worker.name}</h4>
                                                        <span className="bg-teal-500/20 text-teal-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-widest shrink-0">
                                                            Verified
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
                                                        <span className="truncate">{worker.category || "General"}</span>
                                                        {worker.location && (
                                                            <>
                                                                <span className="w-1 h-1 rounded-full bg-slate-600" />
                                                                <span className="flex items-center gap-0.5 truncate"><MapPin size={10} />{worker.location}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-lg shrink-0 mt-1.5 w-max">
                                                        <Star className="text-yellow-400 fill-yellow-400" size={10} />
                                                        <span className="text-white text-[10px] font-bold">{worker.rating || "4.5"}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col items-end gap-2 shrink-0 ml-2">
                                                {onSupportWorker && (
                                                    <button
                                                        onClick={(e) => handleSupportClick(e, worker)}
                                                        className="p-1.5 rounded-full text-slate-500 hover:text-yellow-400 hover:bg-white/5 transition-colors"
                                                        title="Request Correction"
                                                    >
                                                        <Flag size={14} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleSelect(worker)}
                                                    className="flex flex-1 w-[80px] justify-center items-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-[0_0_15px_rgba(20,184,166,0.2)]"
                                                >
                                                    <Calendar size={12} />
                                                    Book
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

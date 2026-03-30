"use client";

import { motion } from "framer-motion";
import { Star, UserCircle, Calendar, Flag } from "lucide-react";

// ─── Shared Worker type (imported everywhere) ───────────────────────────────
export interface Worker {
    id: number;
    name: string;
    role: string;
    rating: number;
    reviews: number;
    tag: string;
    phone?: string;        // real phone — shown only in admin
    agentId?: string;      // agent who registered
    agentName?: string;    // agent display name
    timestamp?: string;    // ISO string
}

// Helper – mask phone for public display  e.g. "98XXX-XXXXX"
export function maskPhone(phone?: string): string {
    if (!phone) return "";
    return phone.replace(/(\d{2})(\d+)(\d{3})/, "$1XXX-$3XXX");
}

// ─── Demo seed data ─────────────────────────────────────────────────────────
const DEFAULT_WORKERS: Worker[] = [
    { id: 1, name: "Rajesh Kumar", role: "Master Electrician", rating: 4.9, reviews: 312, tag: "⚡ Top Rated" },
    { id: 2, name: "Sunita Devi", role: "Interior Painter", rating: 4.8, reviews: 198, tag: "🎨 Expert" },
    { id: 3, name: "Mohan Singh", role: "Plumber", rating: 4.7, reviews: 245, tag: "🔧 Verified" },
    { id: 4, name: "Priya Patel", role: "Carpenter", rating: 4.9, reviews: 167, tag: "🪚 Premium" },
    { id: 5, name: "Arjun Verma", role: "Mason & Tiler", rating: 4.8, reviews: 289, tag: "🏗️ Pro" },
    { id: 6, name: "Kavita Sharma", role: "House Cleaner", rating: 4.6, reviews: 421, tag: "✨ Star" },
    { id: 7, name: "Deepak Nair", role: "AC Technician", rating: 4.9, reviews: 156, tag: "❄️ Certified" },
    { id: 8, name: "Anita Rao", role: "Welder", rating: 4.7, reviews: 203, tag: "🔥 Skilled" },
    { id: 9, name: "Vijay Gupta", role: "Security Guard", rating: 4.8, reviews: 134, tag: "🛡️ Trusted" },
    { id: 10, name: "Lakshmi Iyer", role: "Cook / Chef", rating: 4.9, reviews: 376, tag: "👨‍🍳 Top Chef" },
];

const ACCENT_COLORS = [
    { bg: "from-blue-600/20 to-teal-600/20", border: "border-blue-500/30", btn: "bg-teal-500 hover:bg-teal-400" },
    { bg: "from-purple-600/20 to-blue-600/20", border: "border-purple-500/30", btn: "bg-blue-500 hover:bg-blue-400" },
    { bg: "from-teal-600/20 to-green-600/20", border: "border-teal-500/30", btn: "bg-teal-500 hover:bg-teal-400" },
    { bg: "from-orange-600/20 to-red-600/20", border: "border-orange-500/30", btn: "bg-orange-500 hover:bg-orange-400" },
    { bg: "from-pink-600/20 to-purple-600/20", border: "border-pink-500/30", btn: "bg-pink-500 hover:bg-pink-400" },
];

function WorkerCard({ worker, index, onBookNow, onSupport }: { worker: Worker; index: number; onBookNow: (w: Worker) => void; onSupport?: (w: Worker) => void }) {
    const accent = ACCENT_COLORS[index % ACCENT_COLORS.length];

    return (
        <div
            className={`relative flex-shrink-0 w-64 rounded-2xl p-5 mx-3 border bg-gradient-to-br ${accent.bg} ${accent.border} backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-2xl group cursor-pointer`}
            style={{ boxShadow: "0 4px 30px rgba(0,0,0,0.4)" }}
        >
            {/* Tag */}
            <div className="absolute top-3 right-3 text-xs font-medium text-white/80 bg-white/10 px-2 py-0.5 rounded-full">
                {worker.tag}
            </div>

            {/* Support / Flag Button */}
            {onSupport && (
                <button
                    onClick={(e) => { e.stopPropagation(); onSupport(worker); }}
                    className="absolute top-3 left-3 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors group/flag"
                    title="Request Correction"
                >
                    <Flag size={12} className="group-hover/flag:text-yellow-400 transition-colors" />
                </button>
            )}

            {/* Avatar + Name */}
            <div className="mb-4 flex items-center gap-3">
                <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${accent.bg} border ${accent.border}`}
                    style={{ boxShadow: "0 0 15px rgba(20,184,166,0.2)" }}
                >
                    <UserCircle className="text-teal-300" size={28} />
                </div>
                <div>
                    <p className="text-white font-semibold text-sm leading-tight">{worker.name}</p>
                    <p className="text-slate-400 text-xs mt-0.5">{worker.role}</p>
                    {/* Phone intentionally hidden — revealed only after booking confirmation */}
                </div>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-1.5 mb-4">
                <Star className="text-yellow-400 fill-yellow-400" size={14} />
                <span className="text-white font-bold text-sm">{worker.rating.toFixed(1)}</span>
                <span className="text-slate-500 text-xs">({worker.reviews} reviews)</span>
            </div>

            {/* Book Now — existing button wired to onBookNow */}
            <button
                onClick={() => onBookNow(worker)}
                className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-white text-xs font-semibold transition-all duration-200 ${accent.btn} group-hover:shadow-lg group-hover:scale-105`}
            >
                <Calendar size={13} />
                Book Now
            </button>
        </div>
    );
}

// ─── Skeleton Card ───────────────────────────────────────────────────────────
function SkeletonWorkerCard() {
    return (
        <div
            className="relative flex-shrink-0 w-64 rounded-2xl p-5 mx-3 border border-white/5 bg-slate-800/20 overflow-hidden"
            style={{ boxShadow: "0 4px 30px rgba(0,0,0,0.4)" }}
        >
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] z-0" 
                 style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)" }} />
            
            <div className="absolute top-3 right-3 w-16 h-4 rounded-full bg-slate-700/40 relative z-10" />
            
            <div className="mb-4 flex items-center gap-3 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-slate-700/40" />
                <div className="flex-1">
                    <div className="h-3.5 w-2/3 bg-slate-700/50 rounded mb-2" />
                    <div className="h-2.5 w-1/2 bg-slate-700/30 rounded" />
                </div>
            </div>
            
            <div className="flex items-center gap-1.5 mb-4 relative z-10">
                <div className="w-16 h-3 bg-slate-700/40 rounded" />
            </div>
            
            <div className="w-full h-8 rounded-xl bg-slate-700/30 relative z-10" />
        </div>
    );
}

// ─── Main Marquee Component ──────────────────────────────────────────────────
interface WorkerMarqueeProps {
    workers: Worker[];
    darkMode: boolean;
    onJoinNow: () => void;
    onBookNow: (worker: Worker) => void;
    onSupport?: (worker: Worker) => void;
    isLoading?: boolean;
}

export default function WorkerMarquee({ workers, darkMode, onJoinNow, onBookNow, onSupport, isLoading }: WorkerMarqueeProps) {
    const allWorkers = [...DEFAULT_WORKERS, ...workers];
    const doubled = [...allWorkers, ...allWorkers];

    const renderTrack = (rowItems: any[], reverse: boolean) => (
        <div className="overflow-hidden mb-4">
            <div className="marquee-track" style={reverse ? { animationDirection: "reverse", animationDuration: "35s" } : undefined}>
                {isLoading 
                    ? Array.from({ length: 12 }).map((_, i) => <SkeletonWorkerCard key={`skel-${reverse ? 'r2' : 'r1'}-${i}`} />)
                    : rowItems.map((w, i) => <WorkerCard key={`w-${reverse ? 'r2' : 'r1'}-${w.id}-${i}`} worker={w} index={reverse ? i + 3 : i} onBookNow={onBookNow} onSupport={onSupport} />)
                }
            </div>
        </div>
    );

    return (
        <section
            id="workers"
            className="py-24 overflow-hidden"
            style={{ background: "#020617" }}
        >
            {/* Section Header */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center px-4 mb-12"
            >
                <p className="text-teal-400 text-sm font-semibold tracking-widest uppercase mb-3">
                    Our Professionals
                </p>
                <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                    Meet Our <span className="gradient-text">Expert Workers</span>
                </h2>
                <p className="text-slate-400 text-base max-w-xl mx-auto">
                    Browse through hundreds of verified professionals ready to help you get the job done.
                </p>
                <button
                    onClick={onJoinNow}
                    className="mt-6 btn-shimmer px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:scale-105 transition-transform inline-flex items-center gap-2"
                    style={{ boxShadow: "0 0 20px rgba(59,130,246,0.3)" }}
                >
                    + Register as a Worker
                </button>
            </motion.div>

            {/* Gradient fades */}
            <div className="relative">
                <div className="absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
                    style={{ background: "linear-gradient(to right, #020617, transparent)" }} />
                <div className="absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
                    style={{ background: "linear-gradient(to left, #020617, transparent)" }} />

                {/* Row 1 — left → right */}
                {renderTrack(doubled, false)}

                {/* Row 2 — right → left */}
                {renderTrack([...doubled].reverse(), true)}
            </div>
        </section>
    );
}

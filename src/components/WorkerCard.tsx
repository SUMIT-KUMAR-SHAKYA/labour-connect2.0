"use client";

import {
    Star, MapPin, ArrowRight, CheckCircle2
} from "lucide-react";
import { IWorker } from "@/models/Worker";
import Link from "next/link";

interface WorkerCardProps {
    worker: IWorker | any;
    theme: "light" | "dark";
    userLocationActive?: boolean;
}

const AVATARS: Record<string, string> = {
    "Electrician": "⚡",
    "Plumber": "🔧",
    "Painter": "🎨",
    "Carpenter": "🪚",
    "Mason": "🧱",
    "Cleaner": "🧹",
    "Welder": "🔥",
    "AC Technician": "❄️",
};

export default function WorkerCard({ worker, theme, userLocationActive }: WorkerCardProps) {
    const simDistance = ((worker.rating || 4.5) * 0.7 + (worker.name?.length || 6) * 0.3).toFixed(1);
    const displayImage = worker.image || worker.profileImage || worker.imageUrl || null;
    const emoji = AVATARS[worker.role || worker.trade] || "👷";
    
    // Extract ID based on different potential data structures
    const id = worker._id || worker.id || worker.workerId || "1";
    
    // Initials for avatar fallback
    const initials = worker.name ? worker.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) : "W";

    return (
        <div className={`group relative rounded-2xl border p-5 flex flex-col gap-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 ${
            theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 hover:border-slate-200'
        }`}>
            {/* ── Avatar Row ── */}
            <div className="flex items-start justify-between">
                <div className="relative">
                    {/* Avatar circle */}
                    {displayImage ? (
                        <img src={displayImage} alt={worker.name} className="w-16 h-16 rounded-2xl object-cover" />
                    ) : (
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl select-none bg-gradient-to-br from-blue-600 to-teal-500">
                            {initials}
                        </div>
                    )}
                    {/* Availability dot */}
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
                </div>

                {/* Verified badge */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200">
                    <CheckCircle2 size={12} className="text-blue-950 font-semibold" strokeWidth={2.5} />
                    <span className="text-slate-900 text-[11px] font-bold tracking-wide">
                        Verified
                    </span>
                </div>
            </div>

            {/* ── Identity ── */}
            <div className="flex flex-col gap-1">
                <h3 className={`font-bold text-lg leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{worker.name}</h3>
                <p className="text-slate-500 text-sm font-medium">{worker.role || worker.trade}</p>
            </div>

            {/* ── Rating & Location ── */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                    <Star size={14} className="text-amber-400 fill-amber-400" />
                    <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{(worker.rating || 4.5).toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1 text-slate-400 text-xs font-medium">
                    <MapPin size={12} />
                    <span>{worker.city || worker.location || "Local Area"}</span>
                </div>
            </div>

            {/* ── Price Tag ── */}
            <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                    ₹{worker.price || worker.hourly_rate || worker.rate || 500} / day
                </span>
            </div>

            {/* ── CTA Button ── */}
            <Link 
                href={`/worker/${id}`}
                className="mt-auto flex items-center justify-center gap-2 w-full py-3.5 rounded-full border border-slate-200 bg-white text-slate-900 text-sm font-semibold hover:bg-blue-950 hover:text-white hover:border-blue-950 transition-all duration-200 group-hover:border-blue-950 group-hover:bg-blue-950 group-hover:text-white"
            >
                View Profile
                <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
        </div>
    );
}

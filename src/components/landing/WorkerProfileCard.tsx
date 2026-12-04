"use client";

import { ArrowRight, CheckCircle2, Star } from "lucide-react";
import Link from "next/link";

interface WorkerProfileCardProps {
  id: string;
  initials: string;
  name: string;
  skill: string;
  rating: string;
  reviews: number;
  location: string;
  tags: string[];
  accentColor: string;
  available?: boolean;
}

export default function WorkerProfileCard({
  id,
  initials,
  name,
  skill,
  rating,
  reviews,
  location,
  tags,
  accentColor,
  available = true,
}: WorkerProfileCardProps) {
  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 p-7 flex flex-col gap-5 shadow-sm hover:shadow-md hover:border-slate-200 hover:-translate-y-1 transition-all duration-300">
      {/* ── Avatar Row ── */}
      <div className="flex items-start justify-between">
        <div className="relative">
          {/* Avatar circle */}
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl select-none"
            style={{ background: accentColor }}
          >
            {initials}
          </div>
          {/* Availability dot */}
          {available && (
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
          )}
        </div>

        {/* Verified badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-300">
          <CheckCircle2 size={12} className="text-blue-950 font-semibold" strokeWidth={2.5} />
          <span className="text-slate-900 text-[11px] font-bold tracking-wide">
            Verified
          </span>
        </div>
      </div>

      {/* ── Identity ── */}
      <div className="flex flex-col gap-1">
        <h3 className="text-slate-900 font-bold text-lg leading-tight">{name}</h3>
        <p className="text-slate-500 text-sm font-medium">{skill}</p>
      </div>

      {/* ── Rating & Location ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Star size={14} className="text-amber-400 fill-amber-400" />
          <span className="text-slate-900 text-sm font-bold">{rating}</span>
          <span className="text-slate-400 text-xs">({reviews} reviews)</span>
        </div>
        <span className="text-slate-400 text-xs font-medium">{location}</span>
      </div>

      {/* ── Skill Tags ── */}
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium"
          >
            {tag}
          </span>
        ))}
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

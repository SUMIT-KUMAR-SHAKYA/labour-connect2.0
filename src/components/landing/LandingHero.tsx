"use client";

import { ArrowRight, ShieldCheck, Zap, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

export default function LandingHero() {
  const router = useRouter();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");

  const statsData = [
    { value: t("hero_stats_gps_value"), label: t("hero_stats_gps_label") },
    { value: t("hero_stats_direct_value"), label: t("hero_stats_direct_label") },
    { value: t("hero_stats_verified_value"), label: t("hero_stats_verified_label") },
    { value: t("hero_stats_transparent_value"), label: t("hero_stats_transparent_label") },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("query", searchQuery.trim());
    if (location.trim()) params.set("location", location.trim());
    router.push(`/find-workers?${params.toString()}`);
  };

  return (
    <section
      id="hero"
      className="relative bg-slate-50 min-h-screen pt-[72px] flex items-center overflow-hidden"
    >
      {/* Subtle background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Soft indigo top-right radial */}
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-blue-100 rounded-full blur-[140px] opacity-60 translate-x-1/3 -translate-y-1/4" />
        {/* Bottom left soft glow */}
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-white rounded-full blur-[100px] opacity-80 -translate-x-1/4 translate-y-1/4" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* ── Left: Copy ── */}
          <div className="flex flex-col items-start gap-8">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-950 animate-pulse" />
              {t("hero_pill")}
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-[3.5rem] xl:text-[4rem] font-black text-slate-900 leading-[1.1] tracking-tight">
              {t("hero_headline")}
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-[500px] font-normal">
              {t("hero_desc")}
            </p>

            {/* ── Search Bar ── */}
            <form
              onSubmit={handleSearchSubmit}
              className="w-full max-w-[540px] bg-white border border-slate-200 rounded-2xl p-2 shadow-sm flex flex-col sm:flex-row gap-2 focus-within:border-blue-300 focus-within:shadow-blue-50 transition-all duration-200"
            >
              {/* Service input */}
              <div className="flex items-center gap-2 flex-1 px-3 py-2">
                <Search size={16} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("hero_search_service_placeholder")}
                  className="flex-1 bg-transparent border-none outline-none text-slate-800 text-sm placeholder-slate-400"
                />
              </div>

              {/* Divider */}
              <div className="hidden sm:block w-px bg-slate-100 self-stretch my-1" />

              {/* Location input */}
              <div className="flex items-center gap-2 px-3 py-2 sm:w-44">
                <MapPin size={16} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t("hero_search_location_placeholder")}
                  className="flex-1 bg-transparent border-none outline-none text-slate-800 text-sm placeholder-slate-400"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-blue-950 text-white text-sm font-semibold hover:bg-slate-900 transition-colors shrink-0 shadow-sm"
              >
                {t("hero_search_btn")}
              </button>
            </form>

            {/* Trust chips */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold">
                <ShieldCheck size={13} strokeWidth={2.5} />
                {t("hero_trust_verified")}
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                <Zap size={13} strokeWidth={2.5} fill="currentColor" />
                {t("hero_trust_rates")}
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold">
                <MapPin size={13} strokeWidth={2.5} />
                {t("hero_trust_nearby")}
              </div>
            </div>

            {/* CTA Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Link
                href="/find-workers"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-blue-950 text-white text-sm font-semibold hover:bg-slate-900 transition-all duration-200 shadow-md shadow-blue-950/20 hover:shadow-lg hover:shadow-blue-950/20"
              >
                {t("hero_cta_find")}
                <ArrowRight size={15} strokeWidth={2.5} />
              </Link>
              <Link
                href="/auth/login?role=worker"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:border-blue-300 hover:bg-slate-100 hover:text-blue-950 transition-all duration-200"
              >
                {t("hero_cta_join")}
                <ArrowRight size={15} strokeWidth={2} className="text-slate-400" />
              </Link>
            </div>
          </div>

          {/* ── Right: Visual Card ── */}
          <div className="relative flex items-center justify-center">
            {/* Main soft card */}
            <div className="relative w-full max-w-[440px] bg-white rounded-2xl border border-slate-200 p-8 overflow-hidden shadow-sm">
              {/* Decorative inner glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-slate-100 rounded-full blur-[60px] opacity-70 -translate-y-1/3 translate-x-1/3" />

              {/* Header row */}
              <div className="flex items-center justify-between mb-8 relative">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
                    {t("hero_card_available_now")}
                  </p>
                  <p className="text-slate-900 font-bold text-lg">
                    {t("hero_card_workers_near_you")}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-slate-900 text-xs font-semibold">
                    {t("hero_card_live")}
                  </span>
                </div>
              </div>

              {/* Mini worker list */}
              <div className="flex flex-col gap-3 relative">
                {[
                  { init: "RK", name: "Rajesh Kumar", role: "Electrician", dist: "1.2 km", rating: "4.9", color: "#1E3A8A" },
                  { init: "PS", name: "Priya Sharma", role: "Plumber", dist: "0.8 km", rating: "5.0", color: "#3b82f6" },
                  { init: "AM", name: "Arjun Mehta", role: "Carpenter", dist: "2.1 km", rating: "4.8", color: "#6366f1" },
                ].map((w) => (
                  <div
                    key={w.init}
                    className="flex items-center gap-4 bg-white rounded-2xl px-4 py-3.5 border border-slate-100 hover:border-slate-300 hover:bg-slate-100/50 transition-all duration-200 shadow-sm"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                      style={{ background: w.color }}
                    >
                      {w.init}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-slate-900 font-semibold text-sm truncate">
                        {w.name}
                      </p>
                      <p className="text-slate-500 text-xs">{w.role}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-slate-900 text-xs font-bold">
                        ★ {w.rating}
                      </p>
                      <p className="text-slate-400 text-xs flex items-center gap-0.5 justify-end">
                        <MapPin size={10} className="inline" /> {w.dist}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* GPS hint */}
              <p className="mt-5 text-center text-xs text-slate-400 relative">
                {t("hero_card_gps_hint")}
              </p>
            </div>
          </div>
        </div>

        {/* ── Stats Bar ── */}
        <div className="mt-20 grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-200 rounded-[28px] overflow-hidden border border-slate-200 shadow-sm">
          {statsData.map((stat, i) => (
            <div
              key={stat.label}
              className="bg-white px-8 py-7 flex flex-col gap-1 border-l-2 border-l-transparent hover:border-l-blue-600 transition-colors duration-200"
              style={i === 0 ? { borderLeftColor: "#1E3A8A" } : {}}
            >
              <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {stat.value}
              </p>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


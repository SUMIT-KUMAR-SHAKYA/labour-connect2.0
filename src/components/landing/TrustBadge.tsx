"use client";

import { ShieldCheck, UserCheck, IndianRupee, Users, Clock, ThumbsUp, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function TrustBadge() {
  const { t } = useLanguage();

  const metrics = [
    { value: "10,000+", label: t("trust_metric_workers"), icon: Users, color: "text-blue-950 font-semibold", bg: "bg-slate-100", border: "border-slate-300" },
    { value: "15 Min", label: t("trust_metric_arrival"), icon: Clock, color: "text-blue-950 font-semibold", bg: "bg-slate-100", border: "border-slate-300" },
    { value: "98%", label: t("trust_metric_satisfaction"), icon: ThumbsUp, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
    { value: "50+", label: t("trust_metric_cities"), icon: MapPin, color: "text-blue-950 font-semibold", bg: "bg-slate-100", border: "border-slate-300" },
  ];

  const pillars = [
    {
      icon: UserCheck,
      title: t("trust_pillar1_title"),
      description: t("trust_pillar1_desc"),
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
    },
    {
      icon: ShieldCheck,
      title: t("trust_pillar2_title"),
      description: t("trust_pillar2_desc"),
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
    },
    {
      icon: IndianRupee,
      title: t("trust_pillar3_title"),
      description: t("trust_pillar3_desc"),
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
  ];

  return (
    <section className="bg-[slate-50] py-24 lg:py-32 border-y border-slate-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide">
            {t("trust_pill")}
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
            {t("trust_heading")}
          </h2>
          <p className="text-slate-600 text-lg font-normal max-w-xl leading-relaxed">
            {t("trust_subtext")}
          </p>
        </div>

        {/* ── Metric Counters ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`bg-white rounded-2xl border ${m.border} p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-all duration-200`}
            >
              <div className={`w-11 h-11 rounded-2xl ${m.bg} border ${m.border} flex items-center justify-center`}>
                <m.icon size={20} className={m.color} strokeWidth={2} />
              </div>
              <div>
                <p className={`text-3xl font-black ${m.color} tracking-tight`}>
                  {m.value}
                </p>
                <p className="text-slate-500 text-sm font-medium mt-0.5">{m.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Pillars ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className={`bg-white rounded-2xl border ${pillar.border} p-8 flex flex-col gap-5 shadow-sm hover:shadow-md transition-all duration-200`}
            >
              <div className={`w-14 h-14 rounded-2xl ${pillar.bg} border ${pillar.border} flex items-center justify-center`}>
                <pillar.icon size={24} className={pillar.color} strokeWidth={2} />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}






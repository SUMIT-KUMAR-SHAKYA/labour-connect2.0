"use client";

import { Search, ShieldCheck, Zap } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      step: "01",
      icon: Search,
      title: t("how_step1_title"),
      description: t("how_step1_desc"),
      accentBg: "bg-slate-100",
      accentBorder: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconColor: "text-blue-950 font-semibold",
      iconBg: "bg-blue-100",
      numColor: "text-blue-100",
    },
    {
      step: "02",
      icon: ShieldCheck,
      title: t("how_step2_title"),
      description: t("how_step2_desc"),
      accentBg: "bg-slate-100",
      accentBorder: "border-slate-300",
      hoverBorder: "hover:border-blue-500",
      iconColor: "text-blue-950 font-semibold",
      iconBg: "bg-blue-100",
      numColor: "text-blue-100",
    },
    {
      step: "03",
      icon: Zap,
      title: t("how_step3_title"),
      description: t("how_step3_desc"),
      accentBg: "bg-slate-100",
      accentBorder: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconColor: "text-blue-950 font-semibold",
      iconBg: "bg-blue-100",
      numColor: "text-blue-100",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="bg-[slate-50] border-y border-slate-100 py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide">
            {t("how_pill")}
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
            {t("how_heading")}
          </h2>
          <p className="text-slate-600 text-lg font-normal max-w-md leading-relaxed">
            {t("how_subtext")}
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
          {/* Connector line (desktop only) */}
          <div className="hidden md:block absolute top-16 left-[calc(16.67%+1rem)] right-[calc(16.67%+1rem)] h-px bg-slate-200 z-0" />

          {steps.map((s) => (
            <div
              key={s.step}
              className={`relative z-10 flex flex-col gap-5 bg-white border ${s.accentBorder} ${s.hoverBorder} rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-2xl ${s.iconBg} flex items-center justify-center`}>
                  <s.icon size={22} className={s.iconColor} strokeWidth={2} />
                </div>
                <span className={`text-5xl font-black ${s.numColor} leading-none select-none`}>
                  {s.step}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="text-slate-900 font-bold text-lg">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {s.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}






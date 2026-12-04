"use client";

import { Wrench, Zap, Brush, Hammer, Sparkles, Droplet, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

export default function ServiceCategories() {
  const { t } = useLanguage();

  const categories = [
    {
      id: "plumbing",
      label: t("cat_plumbing"),
      description: t("cat_plumbing_desc"),
      icon: Droplet,
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconHoverBg: "group-hover:bg-blue-100",
    },
    {
      id: "electrical",
      label: t("cat_electrical"),
      description: t("cat_electrical_desc"),
      icon: Zap,
      color: "text-amber-500",
      bg: "bg-amber-50",
      border: "border-amber-100",
      hoverBorder: "hover:border-amber-300",
      iconHoverBg: "group-hover:bg-amber-100",
    },
    {
      id: "carpentry",
      label: t("cat_carpentry"),
      description: t("cat_carpentry_desc"),
      icon: Hammer,
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconHoverBg: "group-hover:bg-blue-100",
    },
    {
      id: "painting",
      label: t("cat_painting"),
      description: t("cat_painting_desc"),
      icon: Brush,
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconHoverBg: "group-hover:bg-blue-100",
    },
    {
      id: "cleaning",
      label: t("cat_cleaning"),
      description: t("cat_cleaning_desc"),
      icon: Sparkles,
      color: "text-blue-950 font-semibold",
      bg: "bg-slate-100",
      border: "border-slate-300",
      hoverBorder: "hover:border-blue-300",
      iconHoverBg: "group-hover:bg-blue-100",
    },
    {
      id: "maintenance",
      label: t("cat_maintenance"),
      description: t("cat_maintenance_desc"),
      icon: Wrench,
      color: "text-slate-600",
      bg: "bg-slate-100",
      border: "border-slate-200",
      hoverBorder: "hover:border-slate-400",
      iconHoverBg: "group-hover:bg-slate-200",
    },
  ];

  return (
    <section id="categories" className="bg-white py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide">
            {t("cat_pill")}
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
            {t("cat_heading")}
          </h2>
          <p className="text-slate-600 text-lg font-normal max-w-md leading-relaxed">
            {t("cat_subtext")}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((category) => (
            <Link
              href={`/find-workers?query=${category.id}`}
              key={category.id}
              className={`group flex flex-col gap-5 p-8 rounded-2xl bg-white border border-slate-100 shadow-sm ${category.hoverBorder} hover:shadow-md hover:-translate-y-1 transition-all duration-300`}
            >
              <div
                className={`w-16 h-16 rounded-2xl ${category.bg} border ${category.border} ${category.iconHoverBg} flex items-center justify-center transition-all duration-300 group-hover:scale-105`}
              >
                <category.icon size={26} className={category.color} strokeWidth={1.8} />
              </div>
              <div className="flex flex-col gap-1.5 flex-1">
                <h3 className="text-xl font-bold text-slate-900">{category.label}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {category.description}
                </p>
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}>
                {t("cat_browse_workers")} <ArrowRight size={12} strokeWidth={2.5} />
              </div>
            </Link>
          ))}
        </div>

        {/* Browse All */}
        <div className="text-center mt-12">
          <Link
            href="/find-workers"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-blue-950 hover:text-white hover:border-blue-950 transition-all duration-200 shadow-sm"
          >
            {t("cat_browse_all")}
            <ArrowRight size={14} strokeWidth={2.5} />
          </Link>
        </div>
      </div>
    </section>
  );
}






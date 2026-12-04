"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Menu, X, Globe, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
  { code: "bn", label: "বাংলা" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "pa", label: "ਪੰਜਾਬੀ" },
];

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  
  // Use the global language context
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { label: t("nav_find_workers"), href: "/find-workers" },
    { label: t("nav_how_it_works"), href: "#how-it-works" },
    { label: t("nav_categories"), href: "#categories" },
  ];

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm py-0"
          : "bg-slate-50/80 backdrop-blur-sm py-2"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-8 h-[72px] flex items-center justify-between">
        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-blue-950 text-white font-black text-sm tracking-tight select-none shadow-md shadow-blue-950/20">
            LC
          </div>
          <span className="font-extrabold text-[1.25rem] tracking-tight text-slate-900 leading-none">
            Labour<span className="text-blue-950 font-semibold">Connect</span>
          </span>
        </Link>

        {/* ── Desktop Links ── */}
        <ul className="hidden lg:flex items-center gap-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="px-4 py-2 rounded-full text-sm font-semibold text-slate-600 hover:text-blue-950 hover:bg-slate-100 transition-all duration-200"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* ── Right Actions ── */}
        <div className="flex items-center gap-4">
          
          {/* Language Selector Dropdown */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setLangOpen(!langOpen)}
              onBlur={() => setTimeout(() => setLangOpen(false), 200)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors border border-slate-200"
            >
              <Globe size={16} className="text-blue-950" />
              <span>{languages.find((l) => l.code === lang)?.label || "English"}</span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
            {langOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 max-h-72 overflow-y-auto bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onMouseDown={() => {
                      setLang(l.code as any);
                      setLangOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm font-medium transition-colors flex items-center justify-between ${
                      lang === l.code ? "bg-slate-100 text-blue-950 font-bold" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{l.label}</span>
                    {lang === l.code && <span className="text-xs text-blue-950">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-3 border-l border-slate-200 pl-4">
            <Link
              href="/auth/login"
              className="text-sm font-semibold text-slate-600 hover:text-blue-950 transition-colors px-2 py-2"
            >
              {t("nav_login")}
            </Link>
            <button
              onClick={() => {
                document.cookie = `lc_user_role=agent; path=/; max-age=86400; SameSite=Lax`;
                window.location.href = "/agent/dashboard";
              }}
              className="text-sm font-semibold text-blue-950 hover:text-slate-900 transition-colors px-2 py-2"
            >
              {t("nav_agent_portal")}
            </button>
            <Link
              href="/auth/login"
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-950 text-white text-sm font-semibold hover:bg-slate-900 transition-all duration-200 shadow-sm shadow-blue-950/20"
            >
              {t("nav_get_started")}
              <ArrowRight size={14} strokeWidth={2.5} />
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* ── Mobile Menu ── */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          mobileOpen ? "max-h-screen opacity-100 border-t border-slate-100" : "max-h-0 opacity-0"
        } bg-white`}
      >
        <div className="px-6 py-6 flex flex-col gap-1">
          {/* Mobile Lang Selector */}
          <div className="flex items-center gap-2 px-4 py-2 mb-2 bg-slate-50 rounded-2xl overflow-x-auto">
            <Globe size={16} className="text-slate-400 shrink-0" />
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code as any)}
                className={`px-3 py-1 rounded-full text-sm font-medium shrink-0 ${
                  lang === l.code ? "bg-white text-blue-950 font-semibold shadow-sm" : "text-slate-500"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-2xl text-base font-semibold text-slate-700 hover:bg-slate-100 hover:text-blue-950 transition-all"
            >
              {link.label}
            </Link>
          ))}
          <div className="border-t border-slate-100 my-3" />
          
          <Link
            href="/auth/login"
            className="px-4 py-3 rounded-2xl text-base font-semibold text-slate-600 hover:bg-slate-50 transition-all"
            onClick={() => setMobileOpen(false)}
          >
            {t("nav_login")}
          </Link>
          <button
            onClick={() => {
              document.cookie = `lc_user_role=agent; path=/; max-age=86400; SameSite=Lax`;
              window.location.href = "/agent/dashboard";
            }}
            className="px-4 py-3 rounded-2xl text-base font-semibold text-blue-950 hover:bg-slate-100 transition-all text-left"
          >
            {t("nav_agent_portal")}
          </button>
          <Link
            href="/auth/login"
            className="flex items-center justify-center gap-2 px-4 py-3.5 mt-2 rounded-full bg-blue-950 text-white text-base font-semibold transition-all hover:bg-slate-900 shadow-sm"
            onClick={() => setMobileOpen(false)}
          >
            {t("nav_get_started")} <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </header>
  );
}







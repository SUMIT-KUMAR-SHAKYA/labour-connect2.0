"use client";

import { useState } from "react";
import { ArrowRight, Twitter, Linkedin, Instagram, Github, X } from "lucide-react";
import Link from "next/link";

type FooterLink = {
  label: string;
  href?: string;
  isModal?: boolean;
  modalTitle?: string;
  modalContent?: string;
};

const footerLinks: Record<string, FooterLink[]> = {
  Platform: [
    { label: "Find Workers", href: "/find-workers" },
    { label: "Post a Job", href: "/auth/login" },
    { label: "Categories", href: "#categories" },
    { label: "Pricing", href: "/pricing" },
  ],
  Company: [
    { label: "About Us", isModal: true, modalTitle: "About LabourConnect", modalContent: "LabourConnect was founded in 2024 to bridge the gap between skilled local workers and households. We believe in fair wages, transparent pricing, and empowering the informal sector with modern technology. Our platform ensures that every worker is background verified and every customer gets the highest quality of service." },
    { label: "Blog", href: "#blog" },
    { label: "Careers", href: "#careers" },
    { label: "Contact", isModal: true, modalTitle: "Contact Us", modalContent: "Need help? Our support team is available 24/7.\n\nEmail: support@labourconnect.com\nPhone: +91 98765 43210\nAddress: Sector 62, Noida, Uttar Pradesh, India 201309" },
  ],
  Legal: [
    { label: "Privacy Policy", isModal: true, modalTitle: "Privacy Policy", modalContent: "Your privacy is important to us. LabourConnect collects personal information such as name, contact details, and location to provide our services. We use industry-standard encryption to protect your data and never sell it to third parties. For workers, Aadhaar details are processed securely and monitored by AI solely for verification purposes." },
    { label: "Terms of Service", isModal: true, modalTitle: "Terms of Service", modalContent: "By using LabourConnect, you agree to treat all users with respect. Customers must provide a safe working environment, and workers must maintain professional conduct. We are a marketplace facilitator and are not directly responsible for the services provided, but we offer a satisfaction guarantee and dispute resolution support." },
    { label: "Cookie Policy", href: "#cookies" },
  ],
};

const socials = [
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Github, href: "#", label: "GitHub" },
];

import { useLanguage } from "@/context/LanguageContext";

export default function LandingFooter() {
  const { t } = useLanguage();
  const [activeModal, setActiveModal] = useState<{ title: string; content: string } | null>(null);

  const footerLinksData = {
    [t("footer_col_platform")]: [
      { label: t("nav_find_workers"), href: "/find-workers" },
      { label: t("nav_login"), href: "/auth/login" },
      { label: t("nav_categories"), href: "#categories" },
      { label: "Pricing", href: "/pricing" },
    ],
    [t("footer_col_company")]: [
      { label: "About Us", isModal: true, modalTitle: "About LabourConnect", modalContent: "LabourConnect was founded to bridge the gap between skilled local workers and households. We believe in fair wages, transparent pricing, and empowering the informal sector with modern technology. Our platform ensures that every worker is background verified and every customer gets the highest quality of service." },
      { label: "Blog", href: "#blog" },
      { label: "Careers", href: "#careers" },
      { label: "Contact", isModal: true, modalTitle: "Contact Us", modalContent: "Need help? Our support team is available 24/7.\n\nEmail: support@labourconnect.com\nPhone: +91 98765 43210\nAddress: Sector 62, Noida, Uttar Pradesh, India 201309" },
    ],
    [t("footer_col_legal")]: [
      { label: "Privacy Policy", isModal: true, modalTitle: "Privacy Policy", modalContent: "Your privacy is important to us. LabourConnect collects personal information such as name, contact details, and location to provide our services. We use industry-standard encryption to protect your data and never sell it to third parties. For workers, Aadhaar details are processed securely solely for verification purposes." },
      { label: "Terms of Service", isModal: true, modalTitle: "Terms of Service", modalContent: "By using LabourConnect, you agree to treat all users with respect. Customers must provide a safe working environment, and workers must maintain professional conduct. We are a marketplace facilitator and provide a satisfaction guarantee and dispute resolution support." },
      { label: "Cookie Policy", href: "#cookies" },
    ],
  };

  return (
    <>
      <footer className="bg-slate-900 text-white">
        {/* CTA Banner */}
        <div className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex flex-col gap-3 max-w-lg">
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                {t("footer_cta_heading")}
              </h2>
              <p className="text-slate-400 text-base">
                {t("footer_cta_subtext")}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 shrink-0">
              <Link
                href="/find-workers"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-blue-950 text-white text-sm font-bold hover:bg-slate-900 transition-all duration-200 shadow-sm shadow-blue-950"
              >
                {t("footer_cta_find_worker")} <ArrowRight size={14} strokeWidth={2.5} />
              </Link>
              <Link
                href="/auth/login?role=worker"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-all duration-200"
              >
                {t("footer_cta_join_worker")}
              </Link>
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 grid grid-cols-2 sm:grid-cols-4 gap-10">
          {/* Brand col */}
          <div className="col-span-2 sm:col-span-1 flex flex-col gap-5">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-blue-950 text-white font-black text-sm shadow-sm">
                LC
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                Labour<span className="text-blue-500">Connect</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              {t("footer_brand_tagline")}
            </p>
            <div className="flex items-center gap-3 mt-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-blue-500 hover:bg-blue-950/10 transition-all"
                >
                  <s.icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinksData).map(([title, links]) => (
            <div key={title} className="flex flex-col gap-4">
              <p className="text-white text-xs font-bold uppercase tracking-widest">
                {title}
              </p>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.isModal ? (
                      <button
                        onClick={() => setActiveModal({ title: link.modalTitle!, content: link.modalContent! })}
                        className="text-slate-400 text-sm hover:text-blue-500 transition-colors text-left"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link
                        href={link.href!}
                        className="text-slate-400 text-sm hover:text-blue-500 transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-slate-500 text-xs">
              © {new Date().getFullYear()} {t("footer_copyright_text")}
            </p>
            <p className="text-slate-500 text-xs">
              {t("footer_built_in_india")}
            </p>
          </div>
        </div>
      </footer>

      {/* Modal Popup */}
      {activeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setActiveModal(null)}
          />

          {/* Dialog */}
          <div className="relative bg-white w-full max-w-lg rounded-2xl p-8 sm:p-10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
            >
              <X size={18} strokeWidth={2.5} />
            </button>

            <h3 className="text-2xl font-black text-slate-900 mb-6 pr-8">
              {activeModal.title}
            </h3>

            <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {activeModal.content}
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="mt-8 w-full py-4 rounded-full bg-blue-950 text-white font-bold text-sm hover:bg-slate-900 transition-all"
            >
              {t("modal_close")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}






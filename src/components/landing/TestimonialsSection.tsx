"use client";

import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Ananya Sharma",
    location: "Delhi, NCR",
    role: "Homeowner",
    rating: 5,
    review:
      "Found a verified plumber within 10 minutes. He arrived on time, fixed the issue professionally, and the price was exactly as quoted. Absolutely no surprises!",
    initials: "AS",
    color: "#3b82f6",
    service: "Plumbing",
  },
  {
    name: "Ravi Menon",
    location: "Bangalore, KA",
    role: "Property Manager",
    rating: 5,
    review:
      "We manage 15 apartments and LabourConnect is our go-to for all maintenance. The workers are always background-verified and consistently professional.",
    initials: "RM",
    color: "#10b981",
    service: "Maintenance",
  },
  {
    name: "Pooja Iyer",
    location: "Chennai, TN",
    role: "Working Professional",
    rating: 5,
    review:
      "Booked a house painter before my parents' visit — entire 2BHK was done beautifully in 2 days. The app is super easy and the worker was a gem!",
    initials: "PI",
    color: "#8b5cf6",
    service: "Painting",
  },
  {
    name: "Deepak Choudhary",
    location: "Jaipur, RJ",
    role: "Small Business Owner",
    rating: 5,
    review:
      "Got an electrician for our office rewiring at a very fair price. He was certified, came with all the tools, and finished ahead of schedule. Will use again.",
    initials: "DC",
    color: "#f59e0b",
    service: "Electrical",
  },
  {
    name: "Sunita Patel",
    location: "Mumbai, MH",
    role: "Homemaker",
    rating: 5,
    review:
      "The deep cleaning team they sent was exceptional. Three workers, incredibly thorough, and the house looked brand new. Transparent pricing made it stress-free.",
    initials: "SP",
    color: "#0ea5e9",
    service: "Cleaning",
  },
  {
    name: "Karan Verma",
    location: "Pune, MH",
    role: "New Homeowner",
    rating: 5,
    review:
      "Just moved in and needed a carpenter for custom shelving. Arjun from LabourConnect did a fantastic job — measured precisely and delivered on the same day.",
    initials: "KV",
    color: "#ef4444",
    service: "Carpentry",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
      ))}
    </div>
  );
}

import { useLanguage } from "@/context/LanguageContext";

export default function TestimonialsSection() {
  const { t } = useLanguage();

  return (
    <section id="testimonials" className="bg-white py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide">
            {t("reviews_pill")}
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
            {t("reviews_heading")}{" "}
            <span className="text-blue-950 font-semibold">{t("reviews_heading_highlight")}</span>
          </h2>
          <p className="text-slate-600 text-lg font-normal max-w-md leading-relaxed">
            {t("reviews_subtext")}
          </p>
        </div>

        {/* Reviews Grid — scrollable on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((tItem) => (
            <div
              key={tItem.name}
              className="group relative bg-white border border-slate-100 rounded-2xl p-7 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-slate-200 transition-all duration-300 flex flex-col gap-5"
            >
              {/* Quote icon */}
              <div className="absolute top-7 right-7 opacity-10 group-hover:opacity-20 transition-opacity">
                <Quote size={32} className="text-slate-400" fill="currentColor" />
              </div>

              {/* Stars + service tag */}
              <div className="flex items-center justify-between">
                <StarRating count={tItem.rating} />
                <span className="text-xs font-semibold text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full">
                  {tItem.service}
                </span>
              </div>

              {/* Review text */}
              <p className="text-slate-700 text-sm leading-relaxed flex-1">
                &ldquo;{tItem.review}&rdquo;
              </p>

              {/* Reviewer identity */}
              <div className="flex items-center gap-3 pt-2 border-t border-slate-50">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ background: tItem.color }}
                >
                  {tItem.initials}
                </div>
                <div>
                  <p className="text-slate-900 text-sm font-bold leading-tight">{tItem.name}</p>
                  <p className="text-slate-400 text-xs">{tItem.role} · {tItem.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom trust stat */}
        <div className="mt-14 text-center">
          <p className="text-slate-500 text-sm font-medium">
            {t("reviews_trust_stat")}
          </p>
        </div>
      </div>
    </section>
  );
}






"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import WorkerProfileCard from "./WorkerProfileCard";

// Map from DUMMY_WORKERS IDs to homepage card data
const workers = [
  {
    id: "w7",
    initials: "AD",
    name: "Anil Das",
    skill: "Certified Electrician",
    rating: "4.9",
    reviews: 214,
    location: "New Delhi, UP",
    tags: ["Wiring", "Panel Setup", "EV Charging"],
    accentColor: "linear-gradient(135deg, #3b82f6, #6366f1)",
    available: true,
  },
  {
    id: "w1",
    initials: "RK",
    name: "Ramesh Kumar",
    skill: "Expert Plumber",
    rating: "4.8",
    reviews: 189,
    location: "New Delhi",
    tags: ["Pipe Fitting", "Drain Repair", "Bathroom"],
    accentColor: "linear-gradient(135deg, #0ea5e9, #06b6d4)",
    available: true,
  },
  {
    id: "w3",
    initials: "AS",
    name: "Amit Sharma",
    skill: "Master Carpenter",
    rating: "4.5",
    reviews: 156,
    location: "Bangalore",
    tags: ["Furniture", "Modular Kitchens", "Flooring"],
    accentColor: "linear-gradient(135deg, #f59e0b, #f97316)",
    available: false,
  },
  {
    id: "w4",
    initials: "VV",
    name: "Vikram Verma",
    skill: "Home Painter",
    rating: "4.7",
    reviews: 98,
    location: "Pune",
    tags: ["Interior", "Texture Walls", "Waterproofing"],
    accentColor: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    available: true,
  },
  {
    id: "w5",
    initials: "RG",
    name: "Rajeev Gupta",
    skill: "Civil & Mason",
    rating: "4.6",
    reviews: 132,
    location: "Gurgaon",
    tags: ["Installation", "Gas Refill", "Servicing"],
    accentColor: "linear-gradient(135deg, #10b981, #0ea5e9)",
    available: true,
  },
  {
    id: "w6",
    initials: "DY",
    name: "Deepak Yadav",
    skill: "General Helper",
    rating: "4.4",
    reviews: 201,
    location: "Noida",
    tags: ["Tiling", "Plastering", "Renovation"],
    accentColor: "linear-gradient(135deg, #ef4444, #f97316)",
    available: false,
  },
];

export default function WorkerProfileGrid() {
  return (
    <section id="workers" className="bg-white py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* ── Section Header ── */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div className="flex flex-col gap-4 max-w-xl">
            {/* Label */}
            <div className="inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border border-slate-300 text-slate-900 text-xs font-semibold tracking-wide">
              Top Rated Workers
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.08]">
              Meet Our Verified
              <br />
              <span className="text-blue-950 font-semibold">Workers</span>
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Every worker on LabourConnect is background-verified, skill-tested,
              and reviewed by real customers — so you can hire with complete
              confidence.
            </p>
          </div>

          <Link
            href="/find-workers"
            className="self-start lg:self-auto inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-slate-200 bg-white text-slate-800 text-sm font-semibold hover:bg-blue-950 hover:text-white hover:border-blue-950 transition-all duration-200 shrink-0 shadow-sm"
          >
            Browse All Workers
            <ArrowRight size={14} strokeWidth={2.5} />
          </Link>
        </div>

        {/* ── Cards Grid ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {workers.map((worker) => (
            <WorkerProfileCard key={worker.id} {...worker} />
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { Star } from "lucide-react";

const REVIEWS = [
    { name: "Priya Sharma", city: "Mumbai", avatar: "PS", role: "Electrician Hired", review: "Best electrician service in Mumbai! Fixed our entire panel in 2 hours. Highly professional.", rating: 5, color: "from-blue-500 to-blue-600" },
    { name: "Rahul Verma", city: "Delhi", avatar: "RV", role: "Plumber Hired", review: "Found a plumber within 20 minutes. Very punctual and charged exactly what was quoted. Will use again.", rating: 5, color: "from-teal-500 to-teal-600" },
    { name: "Anita Desai", city: "Pune", avatar: "AD", role: "Painter Hired", review: "Our apartment looks brand new! The painter was so meticulous and clean. Absolutely recommend.", rating: 5, color: "from-purple-500 to-purple-600" },
    { name: "Suresh Patel", city: "Ahmedabad", avatar: "SP", role: "Carpenter Hired", review: "Got custom wardrobes made at half the market rate. Quality is outstanding. Thank you LabourConnect!", rating: 5, color: "from-orange-500 to-orange-600" },
    { name: "Meena Kulkarni", city: "Nagpur", avatar: "MK", role: "Mason Hired", review: "The mason team was incredible — finished our renovation 3 days early. Super organised.", rating: 5, color: "from-rose-500 to-rose-600" },
    { name: "Vikram Joshi", city: "Hyderabad", avatar: "VJ", role: "AC Tech Hired", review: "AC service done in under an hour. The technician explained everything clearly. Great experience.", rating: 5, color: "from-cyan-500 to-cyan-600" },
    { name: "Kavitha Nair", city: "Bangalore", avatar: "KN", role: "Cleaner Hired", review: "Deep cleaning done to perfection! Every corner was spotless. Booked again next month already.", rating: 5, color: "from-emerald-500 to-emerald-600" },
    { name: "Arjun Singh", city: "Jaipur", avatar: "AS", role: "Welder Hired", review: "Needed urgent gate repair. The welder arrived in 30 mins. Solid work, fair price.", rating: 5, color: "from-amber-500 to-amber-600" },
    { name: "Deepa Rajput", city: "Lucknow", avatar: "DR", role: "Electrician Hired", review: "Installing CCTV was seamless. The electrician was knowledgeable and courteous throughout.", rating: 5, color: "from-indigo-500 to-indigo-600" },
    { name: "Karan Mehta", city: "Chennai", avatar: "KM", role: "Plumber Hired", review: "Water heater issue fixed same day! LabourConnect saved us from a very cold morning!", rating: 5, color: "from-red-500 to-red-600" },
];

// Duplicate for seamless infinite loop
const ALL_REVIEWS = [...REVIEWS, ...REVIEWS];

function StarRow({ count = 5 }: { count?: number }) {
    return (
        <div className="flex items-center gap-0.5">
            {Array.from({ length: count }).map((_, i) => (
                <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
            ))}
        </div>
    );
}

function ReviewCard({ review }: { review: typeof REVIEWS[0] }) {
    return (
        <div
            className="flex-shrink-0 w-[300px] mx-3 rounded-3xl p-6 flex flex-col gap-4 cursor-default select-none"
            style={{
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                backdropFilter: "blur(16px)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            }}
        >
            {/* Star Rating */}
            <StarRow count={review.rating} />

            {/* Review Text */}
            <p className="text-white/90 text-sm font-medium leading-relaxed flex-1">
                &ldquo;{review.review}&rdquo;
            </p>

            {/* Author */}
            <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${review.color} flex items-center justify-center text-white text-xs font-black shadow-lg flex-shrink-0`}>
                    {review.avatar}
                </div>
                <div>
                    <p className="text-white font-black text-sm leading-none">{review.name}</p>
                    <p className="text-white/50 text-[11px] font-medium mt-1">{review.role} · {review.city}</p>
                </div>
            </div>
        </div>
    );
}

interface CustomerReviewsProps {
    darkMode?: boolean;
}

export default function CustomerReviews({ darkMode }: CustomerReviewsProps) {
    return (
        <section className="py-20 overflow-hidden relative"
            style={{
                background: darkMode
                    ? "linear-gradient(135deg, #020617 0%, #0f172a 50%, #020617 100%)"
                    : "linear-gradient(135deg, #1e293b 0%, #0f172a 60%, #1e3a5f 100%)",
            }}
        >
            {/* Ambient glows */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
                    style={{ background: "radial-gradient(circle, #14b8a6, transparent)" }} />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
                    style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
            </div>

            {/* Section Header */}
            <div className="relative z-10 text-center px-6 mb-14">
                <p className="text-teal-400 text-[11px] font-black uppercase tracking-[0.35em] mb-3">
                    Trusted by Thousands
                </p>
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                    What Our Customers Say
                </h2>
                <p className="text-slate-400 mt-3 text-sm font-medium max-w-md mx-auto">
                    Real experiences from real people who found their perfect professional on LabourConnect.
                </p>

                {/* Summary stats row */}
                <div className="flex items-center justify-center gap-8 mt-8">
                    {[
                        { value: "50,000+", label: "Happy Customers" },
                        { value: "4.9 ★", label: "Average Rating" },
                        { value: "98%", label: "Would Recommend" },
                    ].map(stat => (
                        <div key={stat.label} className="text-center">
                            <p className="text-white font-black text-xl">{stat.value}</p>
                            <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mt-0.5">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Marquee Track ── */}
            {/* 
                CSS keyframe defined inline via style tag.
                The marquee moves left (translate from 0 to -50%) 
                since we duplicated all cards — creates seamless loop.
            */}
            <style>{`
                @keyframes marquee-rtl {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .review-marquee-track {
                    animation: marquee-rtl 35s linear infinite;
                }
                .review-marquee-wrap:hover .review-marquee-track {
                    animation-play-state: paused;
                }
            `}</style>

            <div className="review-marquee-wrap relative overflow-hidden">
                {/* Edge fade masks */}
                <div className="absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
                    style={{ background: "linear-gradient(to right, #0f172a, transparent)" }} />
                <div className="absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none"
                    style={{ background: "linear-gradient(to left, #0f172a, transparent)" }} />

                <div className="review-marquee-track flex w-max py-3">
                    {ALL_REVIEWS.map((review, i) => (
                        <ReviewCard key={i} review={review} />
                    ))}
                </div>
            </div>
        </section>
    );
}

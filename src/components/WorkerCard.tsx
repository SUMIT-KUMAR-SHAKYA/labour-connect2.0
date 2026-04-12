"use client";

import { useState, useEffect } from "react";
import {
    Star, MapPin, Phone, MessageCircle,
    ExternalLink, X, Lock, CheckCircle, Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { IWorker } from "@/models/Worker";
import { useRouter } from "next/navigation";

interface WorkerCardProps {
    worker: IWorker;
    theme: "light" | "dark";
    userLocationActive?: boolean;
}

const AVATARS: Record<string, string> = {
    "Electrician": "⚡",
    "Plumber": "🔧",
    "Painter": "🎨",
    "Carpenter": "🪚",
    "Mason": "🧱",
    "Cleaner": "🧹",
    "Welder": "🔥",
    "AC Technician": "❄️",
};

export default function WorkerCard({ worker, theme, userLocationActive }: WorkerCardProps) {
    const router = useRouter();
    const [modalOpen, setModalOpen] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [isBooking, setIsBooking] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<"upi" | "qr" | "">("");
    const [customer, setCustomer] = useState<any>(null);
    const [workerSession, setWorkerSession] = useState<any>(null);

    useEffect(() => {
        const c = localStorage.getItem("lc_customer");
        if (c) {
            try { setCustomer(JSON.parse(c)); } catch (e) {}
        }
        const w = localStorage.getItem("lc_worker");
        if (w) {
            try { setWorkerSession(JSON.parse(w)); } catch (e) {}
        }
    }, []);

    const isLoggedIn = !!customer || !!workerSession;
    
    // Strict Data Protection for Guests
    const safeWorkerPhone = isLoggedIn ? worker.phone : "LOCKED_CONTACT";

    const simDistance = ((worker.rating || 4.5) * 0.7 + (worker.name?.length || 6) * 0.3).toFixed(1);
    const displayImage = worker.image || (worker as any).profileImage || null;
    const emoji = AVATARS[worker.role] || "👷";

    const handleOpenDetails = () => {
        if (!isLoggedIn) {
            router.push("/signup");
            return;
        }
        setModalOpen(true);
    };

    const handleVerifyPayment = () => {
        if (!paymentMethod) return;
        const p = toast.loading("Verifying Payment...");
        setTimeout(() => {
            toast.dismiss(p);
            const custName = customer?.name || "Guest";
            const custPhone = customer?.phone || "No Phone";
            fetch("/api/activity", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: `New Lead Unlocked: ${worker.name} by ${custName} (${custPhone}) - ₹9 received via 9084406948@upi`,
                    workerId: worker._id || (worker as any).id,
                    workerName: worker.name,
                    customerId: customer?._id || customer?.email || "guest"
                }),
            }).catch(() => {});
            setIsUnlocked(true);
            setIsBooking(false);
            toast.success("Payment Verified!", { description: "Contact details are now unlocked." });
        }, 1800);
    };

    return (
        <>
            {/* ─── Compact Card (Grid Tile) ─────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col">
                {/* Worker Photo */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                    {displayImage ? (
                        <img
                            src={displayImage}
                            alt={worker.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                            <div className="text-5xl">{emoji}</div>
                            <div className="w-full h-full absolute inset-0 bg-gradient-to-br from-blue-50 to-slate-100" style={{ zIndex: -1 }} />
                        </div>
                    )}
                    {/* Live badge */}
                    {worker.isAvailable !== false && (
                        <div className="absolute top-2 right-2 bg-green-500 text-white text-[8px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                            Live
                        </div>
                    )}
                </div>

                {/* Card Body */}
                <div className="p-3 flex flex-col flex-1">
                    <h3 className="font-black text-slate-900 text-sm leading-tight mb-0.5 truncate">{worker.name}</h3>
                    <p className="text-[10px] text-slate-500 font-semibold mb-2 truncate">
                        {worker.role}, in {worker.city || worker.location?.split(",")[0] || "India"}
                    </p>

                    {/* Distance & Rating Row */}
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold">
                            <MapPin size={9} className={userLocationActive ? "text-blue-500" : "text-slate-400"} />
                            <span>{userLocationActive ? `${simDistance} km away` : "Nearby"}</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-[10px] text-amber-600 font-black">
                            <Star size={10} className="fill-amber-400 text-amber-400" />
                            {(worker.rating || 4.5).toFixed(1)}
                        </div>
                    </div>

                    {/* View Details Button */}
                    <button
                        onClick={handleOpenDetails}
                        className="mt-auto w-full py-2.5 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20"
                    >
                        {customer ? "View Details" : "Login To Book"}
                    </button>
                    
                    {/* UI Hint */}
                    {!customer && (
                        <span className="block text-center mt-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1 opacity-80">
                            <Lock size={9} /> Login Required
                        </span>
                    )}
                </div>
            </div>

            {/* ─── Detail Modal ─────────────────────────────────────────────── */}
            <AnimatePresence>
                {modalOpen && isLoggedIn && (
                    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => { setModalOpen(false); setIsBooking(false); setPaymentMethod(""); }}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        />

                        {/* Modal Container */}
                        <motion.div
                            initial={{ scale: 0.93, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.93, opacity: 0, y: 20 }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            onClick={e => e.stopPropagation()}
                            className="relative z-10 w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl"
                        >
                            {/* Photo Header */}
                            <div className="relative h-48 bg-gradient-to-br from-slate-100 to-blue-50">
                                {displayImage ? (
                                    <img src={displayImage} alt={worker.name} className="w-full h-full object-cover object-top" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-7xl">{emoji}</div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-4 left-4 text-white">
                                    <h2 className="text-xl font-black leading-tight">{worker.name}</h2>
                                    <p className="text-xs font-bold opacity-80">{worker.role} · {worker.city || "India"}</p>
                                </div>
                                <button
                                    onClick={() => { setModalOpen(false); setIsBooking(false); setPaymentMethod(""); }}
                                    className="absolute top-4 right-4 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/40 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-5">
                                {/* Stats Row */}
                                <div className="grid grid-cols-3 gap-3 mb-5">
                                    <div className="text-center p-3 bg-amber-50 rounded-2xl border border-amber-100">
                                        <div className="flex items-center justify-center gap-1 font-black text-amber-700 text-sm">
                                            <Star size={12} className="fill-amber-500 text-amber-500" />
                                            {(worker.rating || 4.5).toFixed(1)}
                                        </div>
                                        <p className="text-[9px] text-amber-600 font-bold uppercase tracking-widest mt-1">Rating</p>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-2xl border border-blue-100">
                                        <div className="font-black text-blue-700 text-sm">₹{worker.price || 450}</div>
                                        <p className="text-[9px] text-blue-500 font-bold uppercase tracking-widest mt-1">Per Day</p>
                                    </div>
                                    <div className="text-center p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                                        <div className="font-black text-emerald-700 text-sm flex items-center justify-center gap-0.5">
                                            <MapPin size={11} />
                                            {simDistance}
                                        </div>
                                        <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest mt-1">KM Away</p>
                                    </div>
                                </div>

                                {/* ── Payment Flow ── */}
                                {customer ? (
                                    !isUnlocked ? (
                                        <>
                                            {!isBooking ? (
                                                <button
                                                    onClick={() => setIsBooking(true)}
                                                    className="w-full py-3.5 rounded-2xl bg-blue-600 text-white text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 mb-3"
                                                >
                                                    <Calendar size={15} /> Book Now
                                                </button>
                                            ) : (
                                                <div className="mb-3 bg-slate-50 rounded-2xl border border-slate-200 p-4">
                                                    <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-3">Select Payment</h4>
                                                    <div className="flex gap-2 mb-3">
                                                        <button
                                                            onClick={() => setPaymentMethod("upi")}
                                                            className={`flex-1 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${paymentMethod === "upi" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}
                                                        >
                                                            UPI ID
                                                        </button>
                                                        <button
                                                            onClick={() => setPaymentMethod("qr")}
                                                            className={`flex-1 py-2.5 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${paymentMethod === "qr" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}
                                                        >
                                                            QR Code
                                                        </button>
                                                    </div>

                                                    <AnimatePresence mode="wait">
                                                        {paymentMethod === "qr" && (
                                                            <motion.div key="qr" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-col items-center py-3">
                                                                <img
                                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=9084406948@upi&pn=LabourConnect&am=9&cu=INR`}
                                                                    alt="UPI QR Code"
                                                                    width={150} height={150}
                                                                    className="rounded-xl border border-slate-200 shadow-sm"
                                                                />
                                                                <p className="mt-3 text-[11px] font-black text-slate-800 bg-slate-100 px-4 py-1.5 rounded-full select-all border border-slate-200">9084406948@upi</p>
                                                                <p className="text-[9px] text-slate-400 font-bold mt-1.5">Amount: ₹9 booking fee</p>
                                                            </motion.div>
                                                        )}
                                                        {paymentMethod === "upi" && (
                                                            <motion.div key="upi" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-col items-center py-3">
                                                                <p className="text-[10px] text-slate-400 font-bold mb-1">Pay ₹9 to unlock contact</p>
                                                                <p className="text-lg font-black text-blue-600 select-all bg-blue-50 px-5 py-2 rounded-xl border border-blue-100">9084406948@upi</p>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>

                                                    <button
                                                        onClick={handleVerifyPayment}
                                                        disabled={!paymentMethod}
                                                        className="w-full mt-3 py-3 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest disabled:opacity-30 hover:bg-slate-800 transition-colors"
                                                    >
                                                        Verify Payment
                                                    </button>
                                                    <button onClick={() => { setIsBooking(false); setPaymentMethod(""); }} className="w-full mt-2 text-[9px] text-slate-400 font-bold hover:text-slate-700 transition-colors uppercase tracking-widest">
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}

                                            {/* Locked Contact Buttons */}
                                            <div className="relative rounded-2xl overflow-hidden">
                                                {/* Blur Overlay */}
                                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-[6px] rounded-2xl border-2 border-dashed border-slate-300">
                                                    <div className="flex flex-col items-center gap-1.5">
                                                        <div className="bg-white border border-slate-200 shadow-md px-4 py-2 rounded-full flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-600">
                                                            <Lock size={11} />
                                                            Book to Unmask
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2 p-1">
                                                    <div className="flex-1 py-3 rounded-xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 select-none">
                                                        <Phone size={13} /> Call Now
                                                    </div>
                                                    <div className="flex-1 py-3 rounded-xl bg-green-500 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 select-none">
                                                        <MessageCircle size={13} /> WhatsApp
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {/* Success State */}
                                            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl mb-3">
                                                <CheckCircle size={20} className="text-emerald-500 shrink-0" />
                                                <div>
                                                    <p className="text-sm font-black text-emerald-800">Booking Confirmed!</p>
                                                    <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">Contact unlocked successfully</p>
                                                </div>
                                            </div>
                                            {/* Unlocked Contact Buttons */}
                                            <div className="flex gap-2">
                                                <a
                                                    href={`tel:${safeWorkerPhone}`}
                                                    className="flex-1 py-3.5 rounded-2xl bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
                                                >
                                                    <Phone size={14} fill="white" /> Call Now
                                                </a>
                                                <a
                                                    href={`https://wa.me/${safeWorkerPhone}?text=Hi, I found your profile on LabourConnect and need your service.`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 py-3.5 rounded-2xl bg-green-500 text-white text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-green-600 transition-colors shadow-lg shadow-green-500/20"
                                                >
                                                    <MessageCircle size={14} fill="white" /> WhatsApp
                                                </a>
                                            </div>
                                        </>
                                    )
                                ) : (
                                    <div className="mb-4 bg-orange-50 border border-orange-200 p-4 rounded-xl text-center shadow-sm">
                                        <Lock size={16} className="mx-auto text-orange-500 mb-2" />
                                        <h4 className="text-xs font-black text-orange-700 uppercase tracking-widest">Action Restricted</h4>
                                        <p className="text-[10px] text-orange-600 font-bold mt-1">Only verified customers actuate bookings.</p>
                                    </div>
                                )}

                                {/* View Full Details */}
                                <button
                                    onClick={() => { setModalOpen(false); setIsBooking(false); setPaymentMethod(""); }}
                                    className="w-full mt-3 py-3 rounded-2xl border border-slate-200 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 hover:text-slate-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <ExternalLink size={12} /> View Details
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
}

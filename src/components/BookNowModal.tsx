"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    User,
    Phone,
    Calendar,
    CheckCircle,
    IndianRupee,
    MessageCircle,
    ShieldCheck,
    Loader2,
    ArrowRight,
    Smartphone,
} from "lucide-react";
import { Worker } from "./WorkerMarquee";
import { supabase } from "../supabaseClient";
import { QRCodeSVG } from "qrcode.react";
import confetti from "canvas-confetti";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";

// ─── EmailJS Config (replace with your real keys from emailjs.com) ───────────
// NOTE: Create a free account at https://www.emailjs.com
// Then replace the placeholders below with your Service ID, Template ID, and Public Key.
const EMAILJS_SERVICE_ID = "service_7syvfrl";   // e.g. "service_abc123"
const EMAILJS_TEMPLATE_ID = "template_pu9fen7";  // e.g. "template_xyz456"
const EMAILJS_PUBLIC_KEY = "w3v2LhXmGxLVi75P2";    // e.g. "aBcDeFgHiJ..."

// ─── Confetti Helper ─────────────────────────────────────────────────────────
function fireConfetti() {
    const count = 160;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    confetti({ ...defaults, particleCount: Math.floor(count * 0.25), origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount: Math.floor(count * 0.2), origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    // Centre burst
    setTimeout(() => confetti({ ...defaults, particleCount: count, origin: { x: 0.5, y: 0.4 } }), 150);
}

// ─── Config ─────────────────────────────────────────────────────────────────
const UPI_ID = "9084406948@upi";
const UPI_PAYEE_NAME = "LabourConnect";
const BOOKING_AMOUNT = 1;

// ─── Types ───────────────────────────────────────────────────────────────────
interface BookNowModalProps {
    worker: Worker | null;
    onClose: () => void;
}

type Step = "register" | "payment" | "success";

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");
    if (digits.length === 10) return "91" + digits;
    if (digits.length === 12 && digits.startsWith("91")) return digits;
    if (digits.length === 11 && digits.startsWith("0")) return "91" + digits.slice(1);
    return digits;
}

function buildUpiLink(workerName: string): string {
    const note = `BookingFee-${workerName.replace(/\s/g, "")}`;
    return `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_PAYEE_NAME)}&am=${BOOKING_AMOUNT}&cu=INR&tn=${encodeURIComponent(note)}`;
}

function buildWhatsAppLink(workerPhone: string, workerName: string, category: string, customerName: string): string {
    const phone = formatPhone(workerPhone);
    const text = `Hello, I have booked ${workerName} for ${category} via your app. Amount Paid: ₹${BOOKING_AMOUNT}. Customer Name: ${customerName}.`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

// ─── Step Indicator ──────────────────────────────────────────────────────────
function StepDots({ step }: { step: Step }) {
    const steps: Step[] = ["register", "payment", "success"];
    const index = steps.indexOf(step);
    return (
        <div className="flex items-center gap-2 mb-6">
            {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2">
                    <div
                        className="w-2 h-2 rounded-full transition-all duration-500"
                        style={{
                            background: i <= index
                                ? "linear-gradient(135deg,#14b8a6,#3b82f6)"
                                : "rgba(255,255,255,0.15)",
                            boxShadow: i === index ? "0 0 8px rgba(20,184,166,0.8)" : "none",
                            transform: i === index ? "scale(1.5)" : "scale(1)",
                        }}
                    />
                    {i < steps.length - 1 && (
                        <div className="w-6 h-px bg-white/10" />
                    )}
                </div>
            ))}
            <span className="ml-2 text-[10px] text-slate-500 uppercase tracking-widest">
                Step {index + 1} / {steps.length}
            </span>
        </div>
    );
}

// ─── Main Modal ──────────────────────────────────────────────────────────────
export default function BookNowModal({ worker, onClose }: BookNowModalProps) {
    const [step, setStep] = useState<Step>("register");
    const [custName, setCustName] = useState("");
    const [custPhone, setCustPhone] = useState("");
    const [loading, setLoading] = useState(false);
    const [upiClicked, setUpiClicked] = useState(false);
    const [error, setError] = useState("");
    const [bookingId, setBookingId] = useState("");

    const [isMobile, setIsMobile] = useState(true);

    // On open: determine starting step
    useEffect(() => {
        // Detect mobile vs desktop
        if (typeof window !== "undefined") {
            const ua = navigator.userAgent;
            const mobileTest = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
            setIsMobile(mobileTest);
        }

        if (!worker) return;

        // Generate a unique ID for this booking session to prevent duplicate inserts
        setBookingId(crypto.randomUUID?.() || Date.now().toString());

        setError("");
        setUpiClicked(false);
        const savedName = localStorage.getItem("customerName");
        const savedPhone = localStorage.getItem("customerPhone");
        if (savedName && savedPhone) {
            setCustName(savedName);
            setCustPhone(savedPhone);
            setStep("payment");
        } else {
            setCustName("");
            setCustPhone("");
            setStep("register");
        }
    }, [worker]);

    const handleClose = () => {
        if (loading) return;
        onClose();
        // Reset after exit animation
        setTimeout(() => {
            setStep("register");
            setUpiClicked(false);
            setError("");
        }, 300);
    };

    // ── Step 1: Register ────────────────────────────────────────────────────
    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!custName.trim() || !custPhone.trim()) return;
        setLoading(true);
        setError("");
        try {
            const phoneStr = String(custPhone.trim());
            const { error: dbErr } = await supabase.from("customers").insert([
                { name: custName.trim(), phone: phoneStr },
            ]);
            if (dbErr) throw dbErr;
            localStorage.setItem("customerName", custName.trim());
            localStorage.setItem("customerPhone", phoneStr);
            setStep("payment");
        } catch (err: any) {
            setError(err?.message ?? "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // ── Step 2: Confirm Payment ─────────────────────────────────────────────
    const handleConfirmPayment = async () => {
        if (!worker) return;
        setLoading(true);
        setError("");
        try {
            const phoneStr = String(custPhone.trim());

            // 🛡️ SHIELD: Blacklist check — runs BEFORE any upsert
            const { data: blocked } = await supabase
                .from("blacklist")
                .select("id")
                .eq("customer_phone", phoneStr)
                .maybeSingle();
            if (blocked) {
                setError("Access Restricted. Please contact support.");
                setLoading(false);
                return;
            }

            // Execute upsert using the uniquely generated bookingId to prevent duplicates
            const { error: dbErr } = await supabase.from("bookings").upsert([
                {
                    id: bookingId,
                    worker_id: String(worker.id),
                    customer_name: custName,
                    customer_phone: phoneStr,
                    amount: String(BOOKING_AMOUNT),
                    status: "paid",
                },
            ], { onConflict: "id" });

            if (dbErr) throw dbErr;

            // 🎉 1. Fire confetti burst on successful booking
            fireConfetti();

            // 📧 2. Send free admin email alert via EmailJS (fire-and-forget)
            emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID,
                {
                    worker_name: worker.name,
                    worker_service: worker.role,
                    customer_name: custName,
                    customer_phone: String(custPhone.trim()),
                    amount: String(BOOKING_AMOUNT),
                },
                EMAILJS_PUBLIC_KEY
            ).catch((e) => console.warn("EmailJS send failed (check your keys):", e));

            // 📲 3. Show sonner Toast
            toast.success("Booking Confirmed! Redirecting to WhatsApp...");

            // 📲 4. Open WhatsApp ONLY after successful upsert
            if (worker.phone) {
                const waUrl = buildWhatsAppLink(worker.phone, worker.name, worker.role, custName);
                // Wait 500ms before redirecting
                setTimeout(() => window.open(waUrl, "_blank"), 500);
            }
            setStep("success");
        } catch (err: any) {
            // Note for database type errors
            let msg = err?.message ?? "Booking failed. Please try again.";
            if (msg.includes("out of range") || msg.includes("integer")) {
                msg = "Database Error: Please ensure 'phone', 'worker_id', and 'amount' columns are set to TEXT or int8 in Supabase.";
            }
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const slideVariants = {
        initial: { x: 40, opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: -40, opacity: 0 },
    };

    return (
        <AnimatePresence>
            {worker && (
                <motion.div
                    key="bn-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-4"
                    style={{ backdropFilter: "blur(14px)", background: "rgba(2,6,23,0.88)" }}
                    onClick={handleClose}
                >
                    <motion.div
                        key="bn-modal"
                        initial={{ scale: 0.88, opacity: 0, y: 30 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.92, opacity: 0, y: 20 }}
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="relative w-full max-w-md rounded-2xl overflow-hidden"
                        style={{
                            background: "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(2,6,23,1))",
                            border: "1px solid rgba(20,184,166,0.22)",
                            boxShadow: "0 0 70px rgba(20,184,166,0.15), 0 0 40px rgba(59,130,246,0.12), 0 30px 60px rgba(0,0,0,0.8)",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Shimmer top bar */}
                        <div className="h-1 w-full btn-shimmer" />

                        {/* Close button */}
                        <button
                            onClick={handleClose}
                            id="bn-close-btn"
                            className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all z-10"
                            aria-label="Close booking modal"
                        >
                            <X size={15} />
                        </button>

                        <div className="p-7">
                            {/* Header */}
                            <div className="flex items-center gap-3 mb-5">
                                <div
                                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                                    style={{
                                        background: "linear-gradient(135deg,#0d9488,#1d4ed8)",
                                        boxShadow: "0 0 24px rgba(20,184,166,0.5)",
                                    }}
                                >
                                    <Calendar className="text-white" size={19} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-white leading-tight">
                                        Book {worker.name}
                                    </h2>
                                    <p className="text-slate-400 text-xs mt-0.5">{worker.role}</p>
                                </div>
                            </div>

                            <StepDots step={step} />

                            {/* ── Step Content ── */}
                            <AnimatePresence mode="wait">

                                {/* ─ STEP 1: Registration ─ */}
                                {step === "register" && (
                                    <motion.div
                                        key="step-register"
                                        variants={slideVariants}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        transition={{ duration: 0.25 }}
                                    >
                                        <p className="text-slate-300 text-sm mb-5 leading-relaxed">
                                            To book this worker, we need your details for secure confirmation.
                                        </p>
                                        <form onSubmit={handleRegister} className="flex flex-col gap-4">
                                            {/* Name */}
                                            <div>
                                                <label className="text-xs text-slate-400 font-medium block mb-1.5 uppercase tracking-wider">
                                                    Full Name
                                                </label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/70" size={15} />
                                                    <input
                                                        id="bn-cust-name"
                                                        type="text"
                                                        value={custName}
                                                        onChange={(e) => setCustName(e.target.value)}
                                                        placeholder="e.g. Amit Sharma"
                                                        required
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-9 py-3 text-white placeholder-slate-600 text-sm outline-none focus:border-teal-500/60 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* WhatsApp Phone */}
                                            <div>
                                                <label className="text-xs text-slate-400 font-medium block mb-1.5 uppercase tracking-wider">
                                                    WhatsApp Number
                                                </label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-400/70" size={15} />
                                                    <input
                                                        id="bn-cust-phone"
                                                        type="tel"
                                                        value={custPhone}
                                                        onChange={(e) => setCustPhone(e.target.value)}
                                                        placeholder="e.g. 9876543210"
                                                        required
                                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 pl-9 py-3 text-white placeholder-slate-600 text-sm outline-none focus:border-teal-500/60 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {error && (
                                                <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                                                    ⚠ {error}
                                                </p>
                                            )}

                                            {/* Privacy note */}
                                            <div className="flex items-start gap-2 text-xs text-slate-500 bg-white/3 border border-white/5 rounded-xl p-3">
                                                <ShieldCheck size={13} className="text-teal-500 mt-0.5 flex-shrink-0" />
                                                <span>Your data is encrypted and only used for booking confirmation. We never share it.</span>
                                            </div>

                                            <motion.button
                                                id="bn-register-submit"
                                                type="submit"
                                                disabled={loading}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.97 }}
                                                className="w-full btn-shimmer py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 mt-1"
                                            >
                                                {loading
                                                    ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
                                                    : <><ArrowRight size={15} /> Continue to Payment</>
                                                }
                                            </motion.button>
                                        </form>
                                    </motion.div>
                                )}

                                {/* ─ STEP 2: UPI Payment ─ */}
                                {step === "payment" && (
                                    <motion.div
                                        key="step-payment"
                                        variants={slideVariants}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        transition={{ duration: 0.25 }}
                                        className="flex flex-col gap-4"
                                    >
                                        {/* Amount card */}
                                        <div
                                            className="rounded-2xl p-5 text-center"
                                            style={{
                                                background: "linear-gradient(135deg, rgba(13,148,136,0.15), rgba(29,78,216,0.15))",
                                                border: "1px solid rgba(20,184,166,0.25)",
                                            }}
                                        >
                                            <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Booking Fee</p>
                                            <div className="flex items-center justify-center gap-1">
                                                <IndianRupee className="text-teal-400" size={28} />
                                                <span className="text-5xl font-black text-white">{BOOKING_AMOUNT}</span>
                                            </div>
                                            <p className="text-slate-400 text-xs mt-1">Paid securely via UPI</p>
                                        </div>

                                        {/* Booking for */}
                                        <div className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/8">
                                            <div className="w-8 h-8 rounded-lg bg-teal-500/20 border border-teal-500/30 flex items-center justify-center flex-shrink-0">
                                                <User size={14} className="text-teal-400" />
                                            </div>
                                            <div>
                                                <p className="text-white text-sm font-semibold">{worker.name}</p>
                                                <p className="text-slate-500 text-xs">{worker.role}</p>
                                            </div>
                                            <div className="ml-auto text-right">
                                                <p className="text-slate-500 text-[10px]">Booking for</p>
                                                <p className="text-teal-400 text-xs font-medium truncate max-w-[90px]">{custName}</p>
                                            </div>
                                        </div>

                                        {/* Payment Action: QR Code or Deep Link */}
                                        <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-xl border border-white/8">
                                            {isMobile ? (
                                                <>
                                                    <motion.a
                                                        id="bn-upi-pay-btn"
                                                        href={buildUpiLink(worker.name)}
                                                        onClick={() => setUpiClicked(true)}
                                                        whileHover={{ scale: 1.03 }}
                                                        whileTap={{ scale: 0.97 }}
                                                        className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-white font-bold text-sm cursor-pointer select-none"
                                                        style={{
                                                            background: "linear-gradient(135deg, #5b21b6, #7c3aed)",
                                                            boxShadow: "0 0 24px rgba(124,58,237,0.4)",
                                                        }}
                                                    >
                                                        <Smartphone size={16} />
                                                        Pay ₹{BOOKING_AMOUNT} via UPI App
                                                    </motion.a>
                                                    <p className="text-center text-slate-500 text-xs mt-3">
                                                        Tap above to open your UPI app (GPay, PhonePe, Paytm…), complete the payment, then click Confirm.
                                                    </p>
                                                </>
                                            ) : (
                                                <div className="flex flex-col items-center gap-3">
                                                    <div className="p-3 bg-white rounded-xl">
                                                        <QRCodeSVG
                                                            value={buildUpiLink(worker.name)}
                                                            size={150}
                                                            level="H"
                                                            includeMargin={false}
                                                        />
                                                    </div>
                                                    <p className="text-center text-slate-400 text-xs">
                                                        Scan with any UPI App (GPay, PhonePe, Paytm)<br />
                                                        <span className="text-teal-400 font-medium mt-1 inline-block">After paying, click Confirm below</span>
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {error && (
                                            <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                                                ⚠ {error}
                                            </p>
                                        )}

                                        {/* Confirm Payment */}
                                        <motion.button
                                            id="bn-confirm-payment-btn"
                                            onClick={handleConfirmPayment}
                                            disabled={loading || (isMobile && !upiClicked)}
                                            whileHover={(!loading && (!isMobile || upiClicked)) ? { scale: 1.02 } : {}}
                                            whileTap={(!loading && (!isMobile || upiClicked)) ? { scale: 0.97 } : {}}
                                            className="w-full btn-shimmer py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            {loading
                                                ? <><Loader2 size={15} className="animate-spin" /> Confirming Booking…</>
                                                : <><CheckCircle size={15} /> I Have Paid — Confirm Booking</>
                                            }
                                        </motion.button>

                                        {(isMobile && !upiClicked) && (
                                            <p className="text-center text-amber-400/70 text-[11px]">
                                                ↑ Please tap "Pay via UPI" first before confirming.
                                            </p>
                                        )}
                                    </motion.div>
                                )}

                                {/* ─ STEP 3: Success ─ */}
                                {step === "success" && (
                                    <motion.div
                                        key="step-success"
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ type: "spring", stiffness: 280, damping: 22 }}
                                        className="flex flex-col items-center gap-5 py-6 text-center"
                                    >
                                        {/* Glow ring */}
                                        <div className="relative">
                                            <div
                                                className="absolute inset-0 rounded-full"
                                                style={{
                                                    background: "radial-gradient(circle, rgba(20,184,166,0.35) 0%, transparent 70%)",
                                                    transform: "scale(1.8)",
                                                }}
                                            />
                                            <CheckCircle className="text-teal-400 relative z-10" size={64} />
                                        </div>

                                        <div>
                                            <p className="text-white font-black text-xl">Booking Confirmed! 🎉</p>
                                            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
                                                Your ₹{BOOKING_AMOUNT} booking for <span className="text-teal-400 font-medium">{worker.name}</span> is recorded.
                                            </p>
                                        </div>

                                        {worker.phone ? (
                                            <div className="flex items-center gap-2 text-xs text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-2.5">
                                                <MessageCircle size={13} />
                                                WhatsApp opened — coordinate with the worker directly.
                                            </div>
                                        ) : (
                                            <div className="text-xs text-slate-500 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
                                                Our team will contact you shortly to coordinate.
                                            </div>
                                        )}

                                        <motion.button
                                            id="bn-done-btn"
                                            onClick={handleClose}
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.97 }}
                                            className="w-full btn-shimmer py-3 rounded-xl text-white font-bold text-sm mt-1"
                                        >
                                            Done
                                        </motion.button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

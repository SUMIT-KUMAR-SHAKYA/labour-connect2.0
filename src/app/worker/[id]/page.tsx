"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DUMMY_WORKERS, WorkerProfile, Booking } from "@/lib/mockData";
import Link from "next/link";
import {
  Star,
  MapPin,
  Briefcase,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Phone,
  IndianRupee,
  ShieldCheck,
  Lock,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function WorkerPublicProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingDuration, setBookingDuration] = useState("Full Day");
  const [bookingDesc, setBookingDesc] = useState("");

  useEffect(() => {
    // Look in static DUMMY_WORKERS first
    let found: WorkerProfile | undefined = DUMMY_WORKERS.find((w) => w.id === id);

    // If not found, check localStorage for onboarded mock workers
    if (!found) {
      try {
        const localMock = localStorage.getItem("mockWorker");
        if (localMock) {
          const parsed: WorkerProfile = JSON.parse(localMock);
          if (parsed.id === id) found = parsed;
        }
      } catch (e) {}
    }

    if (found) {
      setWorker(found);
      
      // Check if booked
      try {
        const bookingsData = localStorage.getItem("user_bookings");
        if (bookingsData) {
          const bookings: Booking[] = JSON.parse(bookingsData);
          if (bookings.some(b => b.workerId === id && b.status === "pending")) {
            setIsBooked(true);
          }
        }
      } catch (e) {}
    } else {
      setNotFound(true);
    }
  }, [id]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBookWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !bookingDesc) {
      toast.error("Please fill in all fields");
      return;
    }
    
    setIsSubmitting(true);
    
    // Dynamically import to avoid top-level issues if client doesn't have it
    const { createBooking } = await import('@/lib/supabase/queries');
    
    const amount = bookingDuration === "Half Day" ? Math.floor((worker?.rate || 0) / 2) : (worker?.rate || 0);

    const result = await createBooking({
      customer_id: "dev_customer_123", // In a real app, from auth session
      worker_id: id,
      booking_date: bookingDate,
      duration: bookingDuration,
      job_description: bookingDesc,
      status: "pending",
      amount: amount
    });
    
    setIsSubmitting(false);

    if (result.success) {
      setIsBooked(true);
      setIsModalOpen(false);
      toast.success("Booking Confirmed! 🎉", {
        description: "You can now view their full contact details.",
        action: {
          label: "View Dashboard",
          onClick: () => window.location.href = "/customer/dashboard"
        }
      });
    } else {
      toast.error("Failed to save booking");
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
        <ShieldCheck size={48} className="text-slate-300" />
        <h1 className="text-2xl font-black text-slate-700">Worker Not Found</h1>
        <p className="text-slate-400 text-sm">This profile may have been removed or does not exist.</p>
        <Link href="/find-workers" className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-blue-950 transition-all">
          <ArrowLeft size={14} />
          Back to Workers
        </Link>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const initials = worker.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const isAvailable = worker.availability?.toLowerCase().includes("available now");
  
  // Privacy Masking Logic
  const rawPhone = worker.phone || "+91 9876543210";
  const maskedPhone = isBooked ? rawPhone : `${rawPhone.substring(0, 6)}******${rawPhone.substring(rawPhone.length - 2)}`;
  
  const rawAddress = worker.fullAddress || `${worker.location}, India`;
  const maskedAddress = isBooked ? rawAddress : `[Locked - Book to View Full Address]`;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-black text-sm">
            L
          </div>
          <span className="font-black text-slate-800 text-lg tracking-tight">LabourConnect</span>
        </Link>
        <Link
          href="/find-workers"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Workers
        </Link>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Profile Hero Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-6">
          {/* Top color band */}
          <div className="h-28 bg-gradient-to-br from-blue-950 via-slate-800 to-slate-900" />

          <div className="px-8 pb-8">
            {/* Avatar */}
            <div className="flex items-end justify-between -mt-12 mb-6">
              <div className="relative">
                {worker.imageUrl ? (
                  <img
                    src={worker.imageUrl}
                    alt={worker.name}
                    className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg object-cover bg-slate-200"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-black text-3xl">
                    {initials}
                  </div>
                )}
                {/* Online / availability dot */}
                <span
                  className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white shadow-sm ${
                    isAvailable ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />
              </div>

              {/* Hire Now CTA */}
              {!isBooked ? (
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-blue-950 text-white text-sm font-bold hover:bg-slate-900 transition-all duration-200 shadow-md shadow-blue-950/20 hover:shadow-lg"
                >
                  <Briefcase size={15} />
                  Book Worker
                </button>
              ) : (
                <a 
                  href={`tel:${rawPhone}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all duration-200 shadow-md shadow-emerald-600/20 hover:shadow-lg"
                >
                  <Phone size={15} />
                  Call Worker
                </a>
              )}
            </div>

            {/* Name & trade */}
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl font-black text-slate-900">{worker.name}</h1>
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
                    <CheckCircle2 size={11} className="text-blue-950" strokeWidth={2.5} />
                    <span className="text-[10px] font-bold text-slate-700 tracking-wide">Verified</span>
                  </div>
                </div>
                <p className="text-slate-500 font-medium text-base">{worker.trade}</p>
              </div>
            </div>

            {/* Info chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-amber-500">
                  <Star size={14} className="fill-amber-400" />
                  <span className="font-black text-slate-900 text-lg">{worker.rating}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Rating</span>
              </div>

              <div className="flex flex-col gap-1 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center gap-1.5">
                  <IndianRupee size={13} className="text-emerald-600" />
                  <span className="font-black text-slate-900 text-lg">{worker.rate}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Per Day (₹)</span>
              </div>

              <div className="flex flex-col gap-1 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center gap-1.5">
                  <Briefcase size={13} className="text-blue-500" />
                  <span className="font-black text-slate-900 text-base">{worker.experience || "N/A"}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Experience</span>
              </div>

              <div className="flex flex-col gap-1 bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="flex items-center gap-1.5">
                  <Clock size={13} className={isAvailable ? "text-emerald-500" : "text-slate-400"} />
                  <span className={`font-bold text-sm ${isAvailable ? "text-emerald-600" : "text-slate-500"}`}>
                    {isAvailable ? "Now" : "Later"}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Availability</span>
              </div>
            </div>
          </div>
        </div>

        {/* Details card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Contact Info</h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <Phone size={18} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-slate-800 font-semibold text-base flex items-center gap-2">
                    {maskedPhone}
                    {!isBooked && <Lock size={14} className="text-slate-400" />}
                  </p>
                  <p className="text-xs text-slate-500">Mobile Number</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Location</h2>
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-slate-800 font-semibold text-base">{worker.location}</p>
                  <p className={`text-xs mt-1 ${isBooked ? 'text-slate-600' : 'text-amber-600/80 font-medium'}`}>
                    {maskedAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA section */}
        {!isBooked && (
          <div className="mt-6 bg-gradient-to-br from-blue-950 to-slate-900 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-blue-300 mb-1">Ready to Hire?</p>
              <h3 className="text-xl font-black text-white">Book {worker.name.split(" ")[0]} Today</h3>
              <p className="text-slate-400 text-sm mt-1">Book now to unlock full contact details.</p>
            </div>
            <div className="flex gap-3 shrink-0">
              <Link
                href="/find-workers"
                className="px-5 py-3 rounded-full border border-white/20 text-white text-sm font-semibold hover:bg-white/10 transition-all"
              >
                Find Others
              </Link>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="px-7 py-3 rounded-full bg-white text-slate-900 text-sm font-black hover:bg-blue-50 transition-all shadow-lg"
              >
                Hire Now →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl z-10"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full transition-colors"
              >
                <X size={18} />
              </button>
              
              <div className="mb-6">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Book Worker</h2>
                <p className="text-slate-500 text-sm mt-1">Fill in the details to hire {worker.name}.</p>
              </div>

              <form onSubmit={handleBookWorker} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Date of Work</label>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Duration</label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Full Day", "Half Day"].map(dur => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setBookingDuration(dur)}
                        className={`py-3 rounded-xl border text-sm font-semibold transition-all ${
                          bookingDuration === dur 
                            ? "bg-blue-50 border-blue-600 text-blue-700" 
                            : "bg-white border-slate-200 text-slate-600 hover:border-blue-300"
                        }`}
                      >
                        {dur}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">Job Description & Address</label>
                  <textarea
                    required
                    rows={3}
                    value={bookingDesc}
                    onChange={(e) => setBookingDesc(e.target.value)}
                    placeholder="Describe the work and exact address..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 mt-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-600/20"
                >
                  Confirm Booking (₹{bookingDuration === "Half Day" ? Math.floor(worker.rate / 2) : worker.rate})
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

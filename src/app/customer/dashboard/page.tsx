'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Briefcase,
  Calendar,
  Clock,
  History,
  MapPin,
  PlusCircle,
  Search,
  Star,
  UserCircle,
  Wrench,
  LogOut,
  ChevronRight,
  HardHat,
  Zap,
  Droplets,
  Paintbrush
} from "lucide-react";
import dynamic from 'next/dynamic';
import { getCustomerBookings } from "@/lib/supabase/queries";
import { fullLogout, switchPortal } from "@/lib/auth-utils";
import TicketFAB from "@/components/TicketFAB";
import { supabase } from "@/lib/supabase";

const LiveMap = dynamic(() => import('@/components/Map/LiveMap'), {
  ssr: false,
  loading: () => <div className="h-96 w-full bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-slate-400">Loading Live Map...</div>
});

// ── Types ─────────────────────────────────────────────────────────────────────
type BookingStatus = "Active" | "Completed" | "Pending";

interface Booking {
  id: string;
  workerName: string;
  trade: string;
  date: string;
  status: BookingStatus;
  amount: number;
  rating?: number;
}

interface TicketRow {
  id: string;
  issue_type: string;
  description: string;
  status: string;
  created_at: string;
}

const QUICK_SERVICES = [
  { name: "Plumber", icon: <Droplets size={24} className="text-blue-500" />, color: "bg-blue-50" },
  { name: "Electrician", icon: <Zap size={24} className="text-amber-500" />, color: "bg-amber-50" },
  { name: "Carpenter", icon: <Wrench size={24} className="text-orange-500" />, color: "bg-orange-50" },
  { name: "Painter", icon: <Paintbrush size={24} className="text-pink-500" />, color: "bg-pink-50" },
  { name: "Mason", icon: <HardHat size={24} className="text-slate-500" />, color: "bg-slate-100" },
];

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CustomerDashboardPage() {
  const [showJobModal, setShowJobModal] = useState(false);
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [pastBookings, setPastBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveWorkers, setLiveWorkers] = useState<any[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobTrade, setJobTrade] = useState("");
  const [jobDate, setJobDate] = useState("");
  const [jobDuration, setJobDuration] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [ticketLoading, setTicketLoading] = useState(false);

  useEffect(() => {
    const fetchBookingsAndWorkers = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const customerId = session?.user.id || "dev_customer_123";
        const bookings = await getCustomerBookings("dev_customer_123");
        setActiveBookings(bookings.filter(b => b.status === "Active" || b.status === "Pending"));
        setPastBookings(bookings.filter(b => b.status === "Completed"));

        // Fetch Live Workers
        const { data: workersData } = await supabase.from('workers').select('*');
        if (workersData) {
          setLiveWorkers(workersData);
        }

        const { data: ticketData } = await supabase
          .from("tickets")
          .select("*")
          .eq("user_id", customerId)
          .order("created_at", { ascending: false });
        if (ticketData) setTickets(ticketData as TicketRow[]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookingsAndWorkers();
    
    // Subscribe to worker location updates
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'workers' },
        (payload) => {
          supabase.from('workers').select('*').then(({ data }) => {
            if (data) setLiveWorkers(data);
          });
        }
      )
      .subscribe();

    const ticketChannel = supabase
      .channel("customer-tickets")
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets" }, async () => {
        const { data: { session } } = await supabase.auth.getSession();
        const customerId = session?.user.id || "dev_customer_123";
        const { data } = await supabase.from("tickets").select("*").eq("user_id", customerId).order("created_at", { ascending: false });
        if (data) setTickets(data as TicketRow[]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(ticketChannel);
    };
  }, []);

  function handleLogout() {
    fullLogout();
  }

  const handlePostJob = async () => {
    if (!jobTitle.trim() || !jobTrade || !jobDescription.trim()) return;
    setTicketLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user.id || "dev_customer_123";
    const { data, error } = await supabase.from("tickets").insert({
      issue_type: jobTitle.trim(),
      description: `${jobDescription.trim()} Trade: ${jobTrade}. Date: ${jobDate || "Not specified"}. Duration: ${jobDuration || "Not specified"} days. Location: ${jobLocation.trim() || "Not specified"}.`,
      user_id: userId,
      status: "open",
    }).select().maybeSingle();
    if (error) {
      console.error(error);
    } else if (data) {
      setTickets((current) => [data as TicketRow, ...current]);
      setShowJobModal(false);
      setJobTitle("");
      setJobTrade("");
      setJobDate("");
      setJobDuration("");
      setJobLocation("");
      setJobDescription("");
    }
    setTicketLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-12">
      {/* ── Top Nav ── */}
      <nav className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-950 flex items-center justify-center font-black text-sm shadow">
            LC
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">LabourConnect</p>
            <p className="text-slate-400 text-[11px]">Customer Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Portal Switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-800 rounded-xl p-1">
            <button
              onClick={() => switchPortal("worker")}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all"
            >
              Worker
            </button>
            <button
              onClick={() => switchPortal("agent")}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all"
            >
              Agent
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-sm transition-all"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Welcome back!
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Find skilled workers or manage your current bookings.
            </p>
          </div>
          <button
            onClick={() => setShowJobModal(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-blue-950 transition-all shadow-sm"
          >
            <PlusCircle size={16} />
            Post New Job Requirement
          </button>
        </div>

        {/* ── Quick Action Buttons (Instant Booking) ── */}
        <div>
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Zap size={16} className="text-amber-500" />
            Instant Labour Booking
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {QUICK_SERVICES.map((service) => (
              <Link
                href={`/find-workers?query=${service.name.toLowerCase()}`}
                key={service.name}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 hover:border-slate-400 hover:shadow-md transition-all group"
              >
                <div className={`w-12 h-12 rounded-full ${service.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  {service.icon}
                </div>
                <span className="text-sm font-bold text-slate-700">{service.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Live Map Overview ── */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <MapPin size={16} className="text-emerald-500" />
            Live Workers Near You
          </h2>
          <LiveMap workers={liveWorkers} />
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">My Service Requests</h2>
            <span className="text-xs text-slate-400">{tickets.length} tickets</span>
          </div>
          <div className="divide-y divide-slate-100">
            {tickets.length === 0 ? <p className="px-6 py-8 text-center text-sm text-slate-500">No service requests yet.</p> : tickets.map((ticket) => (
              <div key={ticket.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">{ticket.issue_type}</p>
                  <p className="text-sm text-slate-500 line-clamp-2">{ticket.description}</p>
                </div>
                <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">{ticket.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Active Bookings ── */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={16} className="text-blue-500" />
              Active Bookings
            </h2>
            
            {activeBookings.length > 0 ? (
              <div className="space-y-3">
                {activeBookings.map((booking) => (
                  <div key={booking.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                        <UserCircle size={24} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{booking.workerName}</h3>
                        <p className="text-sm text-slate-500 font-medium">{booking.trade}</p>
                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><Clock size={12} /> {booking.date}</span>
                          <span className="font-semibold text-slate-700">₹{booking.amount}/day</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        booking.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {booking.status}
                      </span>
                      <button className="text-blue-600 text-sm font-bold hover:text-blue-800 transition-colors">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center shadow-sm">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                  <Calendar size={24} className="text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium mb-1">No active bookings</p>
                <p className="text-slate-400 text-sm mb-4">You don't have any workers scheduled right now.</p>
                <Link href="/find-workers" className="text-blue-600 font-bold text-sm hover:underline">
                  Find Workers
                </Link>
              </div>
            )}
          </div>

          {/* ── Past Hiring History ── */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <History size={16} className="text-slate-500" />
              Past Hiring History
            </h2>
            
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="divide-y divide-slate-100">
                {pastBookings.map((booking) => (
                  <div key={booking.id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-slate-900 text-sm">{booking.workerName}</h4>
                      <span className="text-xs text-slate-500 font-medium">{booking.date}</span>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{booking.trade}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={12} fill={i < (booking.rating || 0) ? "currentColor" : "none"} className={i >= (booking.rating || 0) ? "text-slate-300" : ""} />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-700">₹{booking.amount}</span>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/customer/history" className="block w-full text-center py-3 text-sm font-bold text-blue-600 bg-slate-50 hover:bg-slate-100 transition-colors border-t border-slate-200">
                View All History
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Post Job Modal ── */}
      {showJobModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-0"
          onClick={() => setShowJobModal(false)}
        >
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-lg z-10 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-black text-slate-900 mb-1">Post a Job Requirement</h2>
            <p className="text-slate-500 text-sm mb-6">Describe what you need, and workers will apply to your job.</p>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Need a plumber for bathroom fitting"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all"
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">Required Trade</label>
                <select value={jobTrade} onChange={(e) => setJobTrade(e.target.value)} className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all appearance-none">
                  <option value="">Select a trade...</option>
                  <option value="plumber">Plumber</option>
                  <option value="electrician">Electrician</option>
                  <option value="carpenter">Carpenter</option>
                  <option value="painter">Painter</option>
                  <option value="mason">Mason</option>
                  <option value="helper">General Helper</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700">Date</label>
                  <input
                    type="date"
                    value={jobDate}
                    onChange={(e) => setJobDate(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700">Duration (Days)</label>
                  <input
                    type="number"
                    value={jobDuration}
                    onChange={(e) => setJobDuration(e.target.value)}
                    min="1"
                    placeholder="1"
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all"
                  />
                </div>
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Describe the work needed"
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all min-h-24"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">Location Area</label>
                <div className="relative">
                  <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="e.g. Andheri West, Mumbai"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-slate-400 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowJobModal(false)}
                className="flex-1 py-3 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handlePostJob}
                disabled={ticketLoading || !jobTitle.trim() || !jobTrade || !jobDescription.trim()}
                className="flex-1 py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-blue-950 disabled:opacity-50 transition-all shadow-sm"
              >
                {ticketLoading ? "Submitting..." : "Post Job"}
              </button>
            </div>
          </div>
        </div>
      )}
      <TicketFAB userRole="customer" userId="dev_customer_123" />
    </div>
  );
}

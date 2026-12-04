"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  HardHat,
  IndianRupee,
  PlusCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  BarChart3,
  LogOut,
  MoreVertical,
  X,
  ZoomIn,
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  Pencil,
  FileSearch,
  Save,
  Target,
  Award,
  AlertTriangle
} from "lucide-react";
import { fullLogout, switchPortal } from "@/lib/auth-utils";
import { DUMMY_WORKERS, AGENTS, WorkerProfile, KycStatus } from "@/lib/mockData";
import { supabase } from "@/lib/supabase";
import WorkerRegistration from "@/components/WorkerRegistration";

type VerificationStatus = "Verified" | "Pending";

// We extend WorkerProfile with status for the dashboard
interface DashboardWorker extends WorkerProfile {
  status: VerificationStatus;
  joinedDate: string;
}

interface TicketRow {
  id: string;
  issue_type: string;
  description: string;
  user_id: string;
  status: string;
  created_at: string;
}

const TRADE_OPTIONS = ["Plumber", "Electrician", "Carpenter", "Painter", "Mason", "Helper"];
const STATUS_OPTIONS: VerificationStatus[] = ["Verified", "Pending"];

// ── KYC Status Badge ──────────────────────────────────────────────────────────
function KycBadge({ status }: { status: KycStatus }) {
  if (status === "verified")
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
        <ShieldCheck size={11} /> Verified
      </span>
    );
  if (status === "pending")
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200">
        <ShieldAlert size={11} /> Pending Review
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold border border-red-200">
      <ShieldX size={11} /> Rejected
    </span>
  );
}

// ── Verification Status Badge ─────────────────────────────────────────────────
function StatusBadge({ status }: { status: VerificationStatus }) {
  return status === "Verified" ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
      <CheckCircle2 size={11} className="text-slate-600" /> Verified
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200">
      <Clock size={11} className="text-amber-500" /> Pending
    </span>
  );
}

// ── Actions Dropdown ──────────────────────────────────────────────────────────
function ActionsMenu({
  onEdit,
  onReviewKyc,
}: {
  onEdit: () => void;
  onReviewKyc: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
      >
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-9 z-20 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 w-44 animate-in fade-in zoom-in-95 duration-150">
          <button
            onClick={() => { setOpen(false); onEdit(); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            <Pencil size={13} className="text-slate-500" />
            Edit Profile
          </button>
          <button
            onClick={() => { setOpen(false); onReviewKyc(); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            <FileSearch size={13} className="text-slate-500" />
            Review KYC
          </button>
        </div>
      )}
    </div>
  );
}

// ── Edit Profile Modal ────────────────────────────────────────────────────────
function EditProfileModal({
  worker,
  onClose,
  onSave,
}: {
  worker: DashboardWorker;
  onClose: () => void;
  onSave: (updated: Partial<DashboardWorker>) => void;
}) {
  const [trade, setTrade] = useState(worker.trade);
  const [dailyRate, setDailyRate] = useState(String(worker.rate));
  const [status, setStatus] = useState<VerificationStatus>(worker.status);

  const handleSave = () => {
    onSave({ trade, rate: parseInt(dailyRate) || worker.rate, status });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md z-10 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">Edit Profile</h2>
            <p className="text-slate-500 text-sm mt-0.5">{worker.name}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-all">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          {/* Trade */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Trade / Skill</label>
            <select
              value={trade}
              onChange={(e) => setTrade(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-blue-400 transition-colors"
            >
              {TRADE_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Daily Rate */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Daily Rate (₹)</label>
            <input
              type="number"
              value={dailyRate}
              onChange={(e) => setDailyRate(e.target.value)}
              placeholder="e.g. 650"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-blue-400 transition-colors"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Account Status</label>
            <div className="flex gap-3">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`flex-1 py-3 rounded-xl border text-sm font-semibold transition-all ${
                    status === s
                      ? s === "Verified"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-amber-400 bg-amber-50 text-amber-700"
                      : "border-slate-200 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-7">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-blue-950 transition-all"
          >
            <Save size={14} /> Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ── KYC Inspection Modal ──────────────────────────────────────────────────────
function KycModal({
  worker,
  onClose,
  onApprove,
  onReject,
}: {
  worker: DashboardWorker;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);

  const frontSrc = worker.idFrontImg || "https://randomuser.me/api/portraits/men/11.jpg";
  const backSrc = worker.idBackImg || "https://randomuser.me/api/portraits/men/12.jpg";

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
        <div
          className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg z-10 animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <img
                src={worker.imageUrl}
                alt={worker.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-slate-100"
              />
              <div>
                <h2 className="text-lg font-black text-slate-900">{worker.name}</h2>
                <p className="text-slate-500 text-sm">{worker.trade} · {worker.phone}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-all">
              <X size={18} />
            </button>
          </div>

          {/* KYC Status */}
          <div className="flex items-center justify-between mb-5 px-4 py-3 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-sm font-semibold text-slate-600">Current KYC Status</span>
            <KycBadge status={worker.kycStatus || 'pending'} />
          </div>

          {/* Masked ID */}
          <p className="text-xs text-slate-400 mb-3 font-medium text-center tracking-wide uppercase">
            Document Reference:{" "}
            <span className="font-mono text-slate-600">XXXX-XXXX-XXXX</span>
          </p>

          {/* ID Images side-by-side */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { label: "Front Side", src: frontSrc },
              { label: "Back Side", src: backSrc },
            ].map(({ label, src }) => (
              <div key={label}>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{label}</p>
                <div
                  className="relative group cursor-zoom-in rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
                  onClick={() => setZoomedImg(src)}
                >
                  <img
                    src={src}
                    alt={label}
                    className="w-full h-36 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {/* Zoom hint overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-2">
                      <ZoomIn size={18} className="text-slate-700" />
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 text-center mt-1">Click to zoom</p>
              </div>
            ))}
          </div>

          {/* Approve / Reject */}
          <div className="flex gap-3">
            <button
              onClick={() => { onReject(); onClose(); }}
              disabled={worker.kycStatus === "rejected"}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full border border-red-200 text-red-600 text-sm font-bold hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ShieldX size={14} /> Reject
            </button>
            <button
              onClick={() => { onApprove(); onClose(); }}
              disabled={worker.kycStatus === "verified"}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-full bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ShieldCheck size={14} /> Approve
            </button>
          </div>
        </div>
      </div>

      {/* ── Lightbox / Zoom ── */}
      {zoomedImg && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm cursor-zoom-out p-4"
          onClick={() => setZoomedImg(null)}
        >
          <img
            src={zoomedImg}
            alt="Zoomed ID"
            className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain animate-in fade-in zoom-in-90 duration-200"
          />
          <button
            onClick={() => setZoomedImg(null)}
            className="absolute top-5 right-5 p-2.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>
      )}
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AgentDashboardPage() {
  const [agent, setAgent] = useState(AGENTS[0]); // Default to AGENT001
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<DashboardWorker[]>([]);
  const [showRegister, setShowRegister] = useState(false);
  const [editWorker, setEditWorker] = useState<DashboardWorker | null>(null);
  const [kycWorker, setKycWorker] = useState<DashboardWorker | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);

  useEffect(() => {
    const localUser = localStorage.getItem("currentUser");
    let currentAgent = AGENTS[0];
    if (localUser) {
      const parsed = JSON.parse(localUser);
      const found = AGENTS.find(a => a.id === parsed.id);
      if (found) {
        currentAgent = found;
        setAgent(found);
      }
    }
    setLoading(false);

    // Filter dummy workers to only those added by this agent
    const filtered = DUMMY_WORKERS
      .filter(w => w.addedByAgentId === currentAgent.id)
      .map(w => ({
        ...w,
        status: w.kycStatus === 'verified' ? 'Verified' : 'Pending' as VerificationStatus,
        joinedDate: "15 Aug 2026"
      }));
    setWorkers(filtered);

    const fetchTickets = async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) setTickets(data as TicketRow[]);
    };
    fetchTickets();
    const ticketChannel = supabase
      .channel("agent-tickets")
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets" }, fetchTickets)
      .subscribe();

    return () => {
      supabase.removeChannel(ticketChannel);
    };
  }, []);

  const totalWorkers = workers.length;
  const activeWorkers = workers.filter((w) => w.status === "Verified").length;
  const monthlyCommission = workers
    .filter((w) => w.status === "Verified")
    .reduce((sum, w) => sum + w.rate * 0.05 * 26, 0);

  const updateWorker = (id: string, patch: Partial<DashboardWorker>) => {
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ── Top Nav ── */}
      <nav className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-950 flex items-center justify-center font-black text-sm shadow">
            LC
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">LabourConnect</p>
            <p className="text-slate-400 text-[11px]">Agent Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-slate-400 text-sm">
            {loading ? "Loading..." : `Agent: ${agent.name} (${agent.id})`}
          </span>

          <button
            onClick={fullLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 text-sm transition-all"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* ── Monthly Performance Banner ── */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-1/4 -translate-y-1/4">
            <Target size={300} />
          </div>
          <div className="z-10 w-full md:w-auto">
            <h2 className="text-2xl font-black mb-1">Monthly Performance</h2>
            <p className="text-blue-200 text-sm">Track your progress towards targets and commissions.</p>
          </div>
          <div className="z-10 flex flex-wrap gap-4 md:gap-8 w-full md:w-auto">
            <div className="flex flex-col">
              <span className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-1">Workers Onboarded</span>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black">{agent.workersAdded}</span>
                <span className="text-blue-300 text-sm font-medium mb-1">/ {agent.monthlyTarget} Target</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-1">Issues Resolved</span>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black">{agent.issuesResolved}</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-blue-300 text-xs font-bold uppercase tracking-widest mb-1">Est. Commission</span>
              <div className="flex items-end gap-2">
                <span className="text-3xl font-black text-emerald-400">₹{agent.commission.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Agent Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Manage and monitor your registered labour workforce.</p>
          </div>
          <button
            onClick={() => setShowRegister(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-blue-950 transition-all shadow-sm"
          >
            <PlusCircle size={16} />
            Register New Worker
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Users size={20} />, label: "Total Labourers Registered", value: totalWorkers },
            { icon: <HardHat size={20} />, label: "Active Workers On-Site", value: activeWorkers },
            {
              icon: <IndianRupee size={20} />,
              label: "Current Month Commission",
              value: `₹${monthlyCommission.toLocaleString("en-IN")}`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                <p className="text-slate-500 text-xs mt-0.5 leading-snug">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Worker Roster Table ── */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
            <BarChart3 size={18} className="text-slate-600" />
            <h2 className="font-bold text-slate-900">Worker Roster (Your Recruits)</h2>
            <span className="ml-auto text-xs text-slate-400">{workers.length} workers</span>
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {["Worker", "Trade", "ID", "Daily Rate", "Status", "KYC Status", "Joined", "Actions"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {workers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                      No workers found. Register your first worker to get started.
                    </td>
                  </tr>
                ) : workers.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Worker */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={w.imageUrl}
                          alt={w.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-100 shrink-0"
                        />
                        <span className="font-semibold text-slate-900">{w.name}</span>
                      </div>
                    </td>
                    {/* Trade */}
                    <td className="px-5 py-4 text-slate-600">{w.trade}</td>
                    {/* Masked ID */}
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-lg tracking-wider">
                        XXXX-XXXX-XXXX
                      </span>
                    </td>
                    {/* Daily Rate */}
                    <td className="px-5 py-4 text-slate-900 font-semibold">₹{w.rate}/day</td>
                    {/* Status */}
                    <td className="px-5 py-4">
                      <StatusBadge status={w.status} />
                    </td>
                    {/* KYC Status */}
                    <td className="px-5 py-4">
                      <KycBadge status={w.kycStatus || 'pending'} />
                    </td>
                    {/* Joined */}
                    <td className="px-5 py-4 text-slate-500 text-xs">{w.joinedDate}</td>
                    {/* Actions */}
                    <td className="px-5 py-4">
                      <ActionsMenu
                        onEdit={() => setEditWorker(w)}
                        onReviewKyc={() => setKycWorker(w)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="sm:hidden divide-y divide-slate-100">
            {workers.map((w) => (
              <div key={w.id} className="px-4 py-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <img
                    src={w.imageUrl}
                    alt={w.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-100 shrink-0 mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{w.name}</p>
                    <p className="text-slate-500 text-xs">{w.trade} · {w.phone}</p>
                    <p className="text-slate-700 text-xs font-semibold mt-0.5">₹{w.rate}/day</p>
                    <div className="flex gap-1.5 mt-1.5 flex-wrap">
                      <StatusBadge status={w.status} />
                      <KycBadge status={w.kycStatus || 'pending'} />
                    </div>
                  </div>
                </div>
                <ActionsMenu
                  onEdit={() => setEditWorker(w)}
                  onReviewKyc={() => setKycWorker(w)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
            <AlertTriangle size={18} className="text-amber-500" />
            <h2 className="font-bold text-slate-900">Live Customer Tickets</h2>
            <span className="ml-auto text-xs text-slate-400">{tickets.length} tickets</span>
          </div>
          <div className="divide-y divide-slate-100">
            {tickets.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500">No tickets found.</p>
            ) : tickets.map((ticket) => (
              <div key={ticket.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{ticket.issue_type}</p>
                  <p className="text-sm text-slate-500">{ticket.description}</p>
                  <p className="text-xs text-slate-400 mt-1">User: {ticket.user_id}</p>
                </div>
                <span className="self-start sm:self-center rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">{ticket.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Register Worker Modal ── */}
      {showRegister && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowRegister(false)}
        >
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-black text-slate-900 mb-1">Register New Worker</h2>
            <p className="text-slate-500 text-sm mb-6">
              Fill in the worker&apos;s basic details to add them to your roster.
            </p>
            <WorkerRegistration
              agentName={agent.name}
              onRegistered={(worker) => {
                setShowRegister(false);
                setWorkers((current) => [{
                  id: String(worker.id || Date.now()),
                  name: String(worker.name || "New Worker"),
                  trade: String(worker.category || "Unspecified"),
                  location: "Current location",
                  rating: 0,
                  rate: Number(worker.daily_rate || 0),
                  imageUrl: "",
                  phone: String(worker.phone || ""),
                  status: "Pending",
                  joinedDate: new Date().toLocaleDateString("en-IN"),
                }, ...current]);
              }}
            />
            <div className="flex gap-3 mt-3">
              <button
                onClick={() => setShowRegister(false)}
                className="flex-1 py-3 rounded-full border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Profile Modal ── */}
      {editWorker && (
        <EditProfileModal
          worker={editWorker}
          onClose={() => setEditWorker(null)}
          onSave={(patch) => updateWorker(editWorker.id, patch)}
        />
      )}

      {/* ── KYC Inspection Modal ── */}
      {kycWorker && (
        <KycModal
          worker={kycWorker}
          onClose={() => setKycWorker(null)}
          onApprove={() => {
            updateWorker(kycWorker.id, { kycStatus: "verified" });
            setKycWorker(null);
          }}
          onReject={() => {
            updateWorker(kycWorker.id, { kycStatus: "rejected" });
            setKycWorker(null);
          }}
        />
      )}
    </div>
  );
}

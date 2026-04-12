"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X, Users, Shield, LogOut, Download, BarChart3, 
    UserCheck, Activity, DollarSign, Radio, Eye, Sliders, Lock,
    Sun, Moon, Trash2, Ban, CheckCircle2, Search, Filter,
    UserCircle, Phone, Mail, Globe, Zap, ArrowLeft, Edit
} from "lucide-react";
import { Worker } from "./WorkerMarquee";
import { toast } from "sonner";

// ─── Constants ─────────────────────────────────────────────────────────────
const CREDENTIALS = {
    SUMIT: { pass: "ceo786", role: "SUMIT", name: "Sumit", title: "CEO" },
    ABHISHEK: { pass: "ptnr123", role: "ABHISHEK", name: "Abhishek", title: "Partner" },
};

// ─── Mini Charts ────────────────────────────────────────────────────────────
function MiniLineChart({ data, color }: { data: number[]; color: string }) {
    if (data.length < 2) return null;
    const max = Math.max(...data, 1);
    const w = 200, h = 40;
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(" ");
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10 opacity-50">
            <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

// ─── Main Admin Component ───────────────────────────────────────────────────
export default function AdminDashboard({ isOpen, onClose, workers: initialWorkers }: { 
    isOpen?: boolean; 
    onClose?: () => void; 
    workers: Worker[];
}) {
    const [workers, setWorkers] = useState<Worker[]>(initialWorkers);
    const [customers, setCustomers] = useState<any[]>([]);
    const [role, setRole] = useState<string | null>(null);
    const [selectedProfile, setSelectedProfile] = useState<"SUMIT" | "ABHISHEK" | null>(null);
    const [pw, setPw] = useState("");
    const [pwErr, setPwErr] = useState("");
    const [activeTab, setActiveTab] = useState<"overview" | "workers" | "customers">("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [adminTheme, setAdminTheme] = useState<'dark' | 'light'>('light');
    const [activities, setActivities] = useState<any[]>([]);
    
    // Admin Edit Modal States
    const [editingWorker, setEditingWorker] = useState<any>(null);
    const [editForm, setEditForm] = useState({ name: "", role: "", phone: "", price: 450, isVerified: false });

    const isSumit = role === "SUMIT";
    const accent = isSumit ? "#14b8a6" : "#3b82f6";
    const isLight = adminTheme === 'light';

    useEffect(() => { 
        setWorkers(initialWorkers); 
        if (role) {
            fetchCustomers();
            fetchActivities(true);
        }
    }, [initialWorkers, role]);

    useEffect(() => {
        if (!role) return;
        const iv = setInterval(() => fetchActivities(false), 5000);
        return () => clearInterval(iv);
    }, [role]);

    const playNotificationSound = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.type = "sine";
            osc.frequency.setValueAtTime(800, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0, ctx.currentTime);
            gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
            osc.start();
            osc.stop(ctx.currentTime + 0.5);
        } catch(e) {}
    };

    const fetchCustomers = async () => {
        try {
            const res = await fetch('/api/customer');
            const json = await res.json();
            if (json.success) setCustomers(json.data);
        } catch (e) { toast.error("Failed to sync customers"); }
    };

    const fetchActivities = async (initial = false) => {
        try {
            const res = await fetch('/api/activity');
            const json = await res.json();
            if (json.success) {
                setActivities(prev => {
                    if (!initial && prev.length > 0) {
                        const prevIds = new Set(prev.map(a => a._id));
                        const hasNew = json.data.some((a: any) => !prevIds.has(a._id));
                        if (hasNew) playNotificationSound();
                    }
                    return json.data;
                });
            }
        } catch (e) {}
    };

    const stats = useMemo(() => {
        const total = workers.length;
        const self = workers.filter(w => w.registeredBy === 'self' || !w.registeredBy).length;
        const agent = workers.filter(w => w.registeredBy === 'agent').length;
        return { total, self, agent, totalCustomers: customers.length };
    }, [workers, customers]);

    const filteredWorkers = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return workers.filter(w => 
            w.name.toLowerCase().includes(query) ||
            (w.phone && w.phone.includes(query)) ||
            (w.city && w.city.toLowerCase().includes(query))
        );
    }, [workers, searchQuery]);

    const filteredCustomers = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return customers.filter(c => 
            c.role !== 'worker' && !c.email?.includes('@worker.temp') &&
            (c.name.toLowerCase().includes(query) || 
            c.email?.toLowerCase().includes(query))
        );
    }, [customers, searchQuery]);

    // Handlers
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const cred = selectedProfile ? CREDENTIALS[selectedProfile] : null;
        if (cred && pw === cred.pass) {
            setRole(cred.role);
            setPw("");
            toast.success(`Access Granted: Welcome back, ${cred.name}`);
        } else {
            setPwErr("Invalid Security Key");
        }
    };

    const toggleWorkerVerify = async (id: any, val: boolean) => {
        const res = await fetch(`/api/worker/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isVerified: !val })
        });
        if (res.ok) setWorkers(prev => prev.map(w => w.id === id ? { ...w, isVerified: !val } : w));
    };

    const blockWorker = async (id: any, currentState: boolean) => {
        if (!isSumit) return toast.error("Higher permission required to block records");
        const res = await fetch(`/api/worker/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isAvailable: !currentState })
        });
        if (res.ok) {
            setWorkers(prev => prev.map(w => w.id === id ? { ...w, isAvailable: !currentState } : w));
            toast.success(currentState ? "Worker Blocked" : "Worker Unblocked");
        }
    };

    const deleteWorker = async (id: any) => {
        if (!isSumit) return toast.error("Higher permission required to delete records");
        if (!confirm("Permanently remove this worker from the system?")) return;
        const res = await fetch(`/api/worker/${id}`, { method: 'DELETE' });
        if (res.ok) {
            setWorkers(prev => prev.filter(w => w.id !== id));
            toast.success("Worker removed permanently.");
        }
    };

    const toggleCustomerBlock = async (id: string, current: boolean) => {
        if (!isSumit) return toast.error("Sumit Access required to block customers");
        const res = await fetch(`/api/customer/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isBlocked: !current })
        });
        if (res.ok) {
            setCustomers(prev => prev.map(c => c._id === id ? { ...c, isBlocked: !current } : c));
            toast.success(current ? "Customer Unblocked" : "Customer Blocked");
        }
    };

    const openEdit = (w: any) => {
        setEditingWorker(w.id || w._id);
        setEditForm({ name: w.name, role: w.role, phone: w.phone, price: w.price || 450, isVerified: w.isVerified || false });
    };

    const saveAdminEdit = async () => {
        const p = toast.loading("Saving changes...");
        const res = await fetch(`/api/worker/${editingWorker}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editForm)
        });
        if (res.ok) {
            setWorkers(prev => prev.map(w => (w.id === editingWorker || (w as any)._id === editingWorker) ? { ...w, ...editForm } : w));
            setEditingWorker(null);
            toast.dismiss(p);
            toast.success("Worker updated successfully!");
        } else {
            toast.dismiss(p);
            toast.error("Failed to update worker");
        }
    };

    const DashboardUI = (
        <div className={`flex flex-col h-full transition-colors duration-300 selection:bg-teal-500/30 ${isLight ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#020617] text-slate-200'}`}>
            {/* Header */}
            <div className={`px-8 py-6 border-b flex items-center justify-between backdrop-blur-md transition-colors ${isLight ? 'bg-white/90 border-slate-200 shadow-sm' : 'bg-slate-900/50 border-white/5'}`}>
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${isLight ? 'bg-teal-50 text-teal-600 border-teal-200 shadow-inner' : 'bg-teal-500/10 text-teal-400 border-teal-500/20'}`}>
                        <Shield size={24} />
                    </div>
                    <div>
                        <h2 className={`text-xl font-black leading-none ${isLight ? 'text-slate-900' : 'text-white'}`}>Admin Control Center</h2>
                        <p className={`text-[10px] uppercase tracking-[0.2em] mt-1 font-bold ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                            Logged in as: <span style={{ color: accent }}>{role} MODE</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setAdminTheme(isLight ? 'dark' : 'light')} className={`p-2.5 rounded-xl border transition-all ${isLight ? 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm' : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'}`}>
                        {isLight ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                    <button onClick={() => setRole(null)} className={`p-2.5 rounded-xl border transition-all ${isLight ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white shadow-sm' : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white'}`}>
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            {/* Main Tabs */}
            <div className={`flex gap-1 px-8 pt-6 border-b ${isLight ? 'border-slate-200 bg-slate-50/50' : 'border-transparent'}`}>
                {[
                    { id: "overview", label: "Overview", icon: BarChart3 },
                    { id: "workers", label: "Worker Management", icon: Users },
                    { id: "customers", label: "Customer Management", icon: UserCircle },
                ].map(t => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id as any)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-t-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            activeTab === t.id 
                            ? (isLight ? 'bg-white text-slate-900 border-t border-x border-slate-200 shadow-[0_-4px_6px_-2px_rgba(0,0,0,0.05)]' : 'bg-white/5 text-white') 
                            : (isLight ? 'text-slate-500 hover:text-slate-900 border-transparent hover:bg-slate-100/50' : 'text-slate-500 hover:text-white border-transparent')
                        }`}
                    >
                        <t.icon size={14} style={{ color: activeTab === t.id ? accent : "inherit" }} /> 
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className={`flex-1 overflow-y-auto p-8 custom-scrollbar ${isLight ? 'bg-[#F8FAFC]' : 'bg-white/[0.02]'}`}>
                <AnimatePresence mode="wait">
                    {activeTab === "overview" && (
                        <motion.div key="ov" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                            {/* TOP STATS ROW */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className={`p-8 rounded-[32px] border shadow-2xl relative overflow-hidden group ${isLight ? 'bg-white border-slate-200' : 'bg-slate-800/40 border-white/5'}`}>
                                    <Users className="text-teal-500 mb-4" size={24} />
                                    <h3 className={`text-5xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{stats.total}</h3>
                                    <p className={`text-[10px] font-black uppercase tracking-widest mt-2 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Total Workers</p>
                                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity text-teal-600">
                                        <Users size={120} />
                                    </div>
                                </div>
                                <div className={`p-8 rounded-[32px] border shadow-2xl relative overflow-hidden group ${isLight ? 'bg-white border-slate-200' : 'bg-slate-800/40 border-white/5'}`}>
                                    <Activity className="text-blue-500 mb-4" size={24} />
                                    <h3 className={`text-5xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{stats.self}</h3>
                                    <p className={`text-[10px] font-black uppercase tracking-widest mt-2 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Registered by Self</p>
                                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity text-blue-600">
                                        <Activity size={120} />
                                    </div>
                                </div>
                                <div className={`p-8 rounded-[32px] border shadow-2xl relative overflow-hidden group ${isLight ? 'bg-white border-slate-200' : 'bg-slate-800/40 border-white/5'}`}>
                                    <UserCheck className="text-purple-500 mb-4" size={24} />
                                    <h3 className={`text-5xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{stats.agent}</h3>
                                    <p className={`text-[10px] font-black uppercase tracking-widest mt-2 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Agent Registered</p>
                                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity text-purple-600">
                                        <UserCheck size={120} />
                                    </div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className={`p-8 rounded-[32px] border ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/20 border-white/5'}`}>
                                    <h4 className={`text-xs font-black uppercase tracking-widest mb-8 border-l-2 border-teal-500 pl-4 ${isLight ? 'text-slate-800' : 'text-slate-500'}`}>Platform Growth</h4>
                                    <MiniLineChart data={[10, 40, 20, 80, 50, 90, 100]} color="#14b8a6" />
                                </div>
                                <div className={`p-8 rounded-[32px] border ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/20 border-white/5'}`}>
                                    <h4 className={`text-xs font-black uppercase tracking-widest mb-8 border-l-2 border-blue-500 pl-4 ${isLight ? 'text-slate-800' : 'text-slate-500'}`}>Total Customers</h4>
                                    <div className="flex items-center gap-6">
                                        <div className={`w-16 h-16 rounded-3xl flex items-center justify-center border ${isLight ? 'bg-blue-50 text-blue-600 border-blue-200 shadow-inner' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                                            <UserCircle size={32} />
                                        </div>
                                        <div>
                                            <p className={`text-3xl font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>{stats.totalCustomers}</p>
                                            <p className={`text-[10px] font-bold uppercase ${isLight ? 'text-slate-500' : 'text-slate-600'}`}>Active Accounts</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* REAL TIME ACTIVITY LOG */}
                            <div className={`p-8 rounded-[32px] border ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/20 border-white/5'}`}>
                                <div className="flex items-center justify-between mb-8">
                                    <h4 className={`text-xs font-black uppercase tracking-widest pl-4 border-l-2 border-emerald-500 ${isLight ? 'text-slate-900' : 'text-slate-400'}`}>Real-Time Activity Alerts</h4>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className={`text-[9px] font-black uppercase tracking-widest ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>Live Server Link</span>
                                    </div>
                                </div>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-4">
                                    {activities.length === 0 ? (
                                        <p className={`text-sm font-medium ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>No recent booking activity tracked.</p>
                                    ) : activities.map((act) => {
                                        const isNew = Date.now() - new Date(act.createdAt).getTime() < 10000;
                                        return (
                                        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} key={act._id || Math.random()} className={`relative p-4 rounded-2xl flex items-start gap-4 border transition-all hover:scale-[1.01] overflow-hidden ${isNew ? (isLight ? 'bg-orange-50 border-orange-200 shadow-sm animate-pulse' : 'bg-orange-500/10 border-orange-500/20 animate-pulse') : (isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-800/40 border-white/5')}`}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${isLight ? 'bg-emerald-50 text-emerald-600 border-emerald-200 shadow-sm' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                                                <Zap size={14} />
                                            </div>
                                            <div className="flex-1">
                                                <p className={`text-sm font-black leading-tight ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>{act.message}</p>
                                                <p className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>{new Date(act.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                            </div>
                                            {isNew && (
                                                <div className="absolute top-0 right-0 bg-orange-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-bl-lg flex items-center gap-1 leading-none shadow-sm">
                                                    <div className="w-1 h-1 bg-white rounded-full animate-ping" /> New
                                                </div>
                                            )}
                                        </motion.div>
                                    )})}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "workers" && (
                        <motion.div key="wr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="relative">
                                <Search className={`absolute left-6 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} size={20} />
                                <input 
                                    type="text" 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search workers by name, phone..." 
                                    className={`w-full rounded-2xl px-14 py-5 outline-none transition-all font-bold border shadow-sm ${isLight ? 'bg-white border-slate-200 text-slate-900 focus:border-teal-500 focus:ring-4 ring-teal-500/10 placeholder:text-slate-400' : 'bg-white/5 border-white/10 text-white focus:border-teal-500/30'}`}
                                />
                            </div>

                            <div className={`rounded-[32px] border overflow-hidden ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/20 border-white/5'}`}>
                                <table className="w-full text-left">
                                    <thead className={`text-[10px] font-black uppercase tracking-widest ${isLight ? 'bg-slate-50 text-slate-500 border-b border-slate-200' : 'bg-white/5 text-slate-500'}`}>
                                        <tr>
                                            <th className="px-8 py-6">Professional</th>
                                            <th className="px-8 py-6">Identity Link</th>
                                            <th className="px-8 py-6">Status</th>
                                            <th className="px-8 py-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${isLight ? 'divide-slate-100' : 'divide-white/5'}`}>
                                        {filteredWorkers.map(w => (
                                            <tr key={w.id} className={`transition-colors group ${isLight ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black border ${isLight ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-slate-800 text-teal-400 border-white/5'}`}>
                                                            {w.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className={`font-black text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>{w.name}</p>
                                                            <p className={`text-[10px] font-black uppercase ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>{w.role}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className={`px-8 py-6 font-mono text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                                                    <span className={`font-black italic tracking-widest ${isLight ? 'text-primary' : 'text-primary'}`}>
                                                        {isSumit ? w.phone : `XXXXX-${w.phone?.slice(-3) || '123'}`}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <button 
                                                            onClick={() => toggleWorkerVerify(w.id, !!w.isVerified)}
                                                            className={`w-12 h-6 rounded-full relative transition-all border shadow-inner ${w.isVerified ? 'bg-teal-500 border-teal-600' : (isLight ? 'bg-slate-200 border-slate-300' : 'bg-slate-700 border-white/10')}`}
                                                        >
                                                            <motion.div animate={{ x: w.isVerified ? 24 : 4 }} className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md" />
                                                        </button>
                                                        <span className={`text-[10px] font-black uppercase tracking-widest ${w.isVerified ? 'text-teal-600' : (isLight ? 'text-slate-400' : 'text-slate-600')}`}>
                                                            {w.isVerified ? 'Verified' : 'Pending'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => openEdit(w)} className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${isLight ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-600 hover:text-white' : 'bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500 hover:text-white'}`}><Edit size={16} /></button>
                                                        {isSumit && (
                                                            <>
                                                                <button onClick={()=>blockWorker(w.id, !!w.isAvailable)} className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${w.isAvailable ? (isLight ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-600 hover:text-white' : 'bg-orange-500/10 text-orange-500 border-orange-500/20 hover:bg-orange-500 hover:text-white') : (isLight ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-slate-800 text-slate-400 border-slate-700')}`}><Ban size={16} /></button>
                                                                <button onClick={()=>deleteWorker(w.id)} className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${isLight ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white' : 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white'}`}><Trash2 size={16} /></button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "customers" && (
                        <motion.div key="cs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                            <div className="relative">
                                <Search className={`absolute left-6 top-1/2 -translate-y-1/2 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} size={20} />
                                <input 
                                    type="text" 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search customers by name, email..." 
                                    className={`w-full rounded-2xl px-14 py-5 outline-none transition-all font-bold border shadow-sm ${isLight ? 'bg-white border-slate-200 text-slate-900 focus:border-teal-500 focus:ring-4 ring-teal-500/10 placeholder:text-slate-400' : 'bg-white/5 border-white/10 text-white focus:border-teal-500/30'}`}
                                />
                            </div>

                            <div className={`rounded-[32px] border overflow-hidden ${isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-800/20 border-white/5'}`}>
                                <table className="w-full text-left">
                                    <thead className={`text-[10px] font-black uppercase tracking-widest ${isLight ? 'bg-slate-50 text-slate-500 border-b border-slate-200' : 'bg-white/5 text-slate-500'}`}>
                                        <tr>
                                            <th className="px-8 py-6">Customer Profile</th>
                                            <th className="px-8 py-6">System Status</th>
                                            <th className="px-8 py-6 text-right">Administrative</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${isLight ? 'divide-slate-100' : 'divide-white/5'}`}>
                                        {filteredCustomers.map(c => (
                                            <tr key={c._id} className={`transition-colors group ${isLight ? 'hover:bg-slate-50' : 'hover:bg-white/5'}`}>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${isLight ? 'bg-slate-100 text-slate-400 border-slate-200' : 'bg-slate-800 text-slate-500 border-white/5'}`}>
                                                            <UserCircle size={20} />
                                                        </div>
                                                        <div>
                                                            <p className={`font-black text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>{c.name}</p>
                                                            <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isLight ? 'text-slate-500' : 'opacity-40'}`}>{c.email || 'No Email'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                     <div className={`flex items-center gap-2 text-[9px] font-black uppercase ${c.isBlocked ? 'text-red-600' : 'text-green-600'}`}>
                                                        <div className={`w-2 h-2 rounded-full shadow-sm ${c.isBlocked ? 'bg-red-500' : 'bg-green-500'}`} />
                                                        {c.isBlocked ? 'Blocked Account' : 'Active Account'}
                                                     </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    {isSumit ? (
                                                        <div className="flex justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => toggleCustomerBlock(c._id, c.isBlocked)} className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${c.isBlocked ? (isLight ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-600 hover:text-white' : 'bg-green-500/10 text-green-500 border-green-500/20') : (isLight ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-600 hover:text-white' : 'bg-orange-500/10 text-orange-500 border-orange-500/20')}`}>
                                                                <Ban size={16} />
                                                            </button>
                                                            <button className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${isLight ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-600 hover:text-white' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}><Trash2 size={16} /></button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Restricted</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            
            {/* Admin Edit Modal */}
            <AnimatePresence>
                {editingWorker && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className={`w-full max-w-md p-6 rounded-3xl shadow-2xl relative ${isLight ? 'bg-white' : 'bg-slate-900 border border-white/10'}`}>
                            <button onClick={() => setEditingWorker(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                            <h3 className={`text-xl font-black mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}>Edit Worker Profile</h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Full Name</label>
                                    <input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className={`w-full rounded-xl px-4 py-3 outline-none border focus:border-blue-500 ${isLight ? 'bg-slate-50' : 'bg-slate-800 border-white/5 text-white'}`} />
                                </div>
                                <div>
                                    <label className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Profession</label>
                                    <input type="text" value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} className={`w-full rounded-xl px-4 py-3 outline-none border focus:border-blue-500 ${isLight ? 'bg-slate-50' : 'bg-slate-800 border-white/5 text-white'}`} />
                                </div>
                                <div>
                                    <label className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Phone</label>
                                    <input type="text" value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className={`w-full rounded-xl px-4 py-3 outline-none border focus:border-blue-500 ${isLight ? 'bg-slate-50' : 'bg-slate-800 border-white/5 text-white'}`} />
                                </div>
                                <div>
                                    <label className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>Verification Status</label>
                                    <div className="flex items-center gap-3 mt-2">
                                        <button onClick={() => setEditForm({...editForm, isVerified: !editForm.isVerified})} className={`w-12 h-6 rounded-full relative transition-all border ${editForm.isVerified ? 'bg-teal-500 border-teal-600' : 'bg-slate-300 border-slate-400'}`}>
                                            <motion.div animate={{ x: editForm.isVerified ? 24 : 4 }} className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md" />
                                        </button>
                                        <span className={`text-xs font-bold ${editForm.isVerified ? 'text-green-600' : 'text-slate-500'}`}>{editForm.isVerified ? "Verified User" : "Unverified"}</span>
                                    </div>
                                </div>
                                <button onClick={saveAdminEdit} className="w-full mt-4 py-3 rounded-xl bg-blue-600 text-white font-black uppercase text-xs hover:bg-blue-700 tracking-widest">
                                    Save Changes
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );

    const LoginUI = (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-slate-950">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm">
                {!selectedProfile ? (
                    <>
                        <div className="w-20 h-20 bg-teal-500/20 rounded-[32px] flex items-center justify-center mx-auto mb-8 text-teal-500 shadow-2xl shadow-teal-500/20 border border-teal-500/30">
                            <Shield size={40} />
                        </div>
                        <h2 className="text-4xl font-black text-white mb-2 tracking-tighter">Command Center</h2>
                        <p className="text-slate-500 font-medium mb-12">Authorized Personnel Only</p>
                        <div className="grid grid-cols-2 gap-6">
                            <button onClick={() => setSelectedProfile("SUMIT")} className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-teal-500/50 transition-all text-center group shadow-xl">
                                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">⚡</div>
                                <p className="text-white font-bold text-xs uppercase tracking-widest">Sumit</p>
                            </button>
                            <button onClick={() => setSelectedProfile("ABHISHEK")} className="p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all text-center group shadow-xl">
                                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">📊</div>
                                <p className="text-white font-bold text-xs uppercase tracking-widest">Abhishek</p>
                            </button>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="w-24 h-24 mx-auto rounded-full border-4 flex items-center justify-center text-4xl shadow-2xl" style={{ borderColor: accent }}>
                            {selectedProfile === "SUMIT" ? "⚡" : "📊"}
                        </div>
                        <h3 className="text-2xl font-black text-white uppercase tracking-widest">{selectedProfile}</h3>
                        <div className="relative">
                            <Lock size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="password" 
                                value={pw} 
                                onChange={e => setPw(e.target.value)} 
                                placeholder="Security Code" 
                                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-14 pr-6 py-5 text-white text-center text-2xl outline-none focus:border-teal-500/50" 
                                autoFocus 
                            />
                        </div>
                        {pwErr && <p className="text-red-500 font-bold text-xs animate-shake">{pwErr}</p>}
                        <button type="submit" className="w-full py-5 rounded-2xl font-black uppercase tracking-widest text-white shadow-2xl hover:scale-[1.02] active:scale-95 transition-all" style={{ background: `linear-gradient(135deg, ${accent}, #1e293b)`, boxShadow: `0 20px 40px -10px ${accent}40` }}>
                            Establish Session
                        </button>
                        <button type="button" onClick={() => setSelectedProfile(null)} className="flex items-center gap-2 mx-auto mt-4 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
                            <ArrowLeft size={12} /> Re-route Matrix
                        </button>
                    </form>
                )}
            </motion.div>
        </div>
    );

    if (isOpen !== undefined) {
        return (
            <AnimatePresence>
                {isOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-xl" onClick={onClose}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-7xl h-[90vh] bg-slate-900 rounded-[40px] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)]" onClick={e => e.stopPropagation()}>
                            {!role ? LoginUI : DashboardUI}
                            <button onClick={onClose} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors z-[100]"><X size={24} /></button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-foreground overflow-hidden">
            {!role ? LoginUI : DashboardUI}
        </div>
    );
}

"use client";

import { useState, useEffect } from "react";
import {
  Shield,
  LogOut,
  Users,
  Briefcase,
  Ticket,
  Activity,
  UserCircle,
  Ban,
  CheckCircle2,
  AlertCircle,
  X,
  Star,
  MapPin,
  Phone,
  Clock,
  ChevronRight
} from "lucide-react";
import { fullLogout } from "@/lib/auth-utils";
import { AGENTS, DUMMY_WORKERS, Agent, WorkerProfile, AuditLog, AUDIT_LOGS } from "@/lib/mockData";
import { toast } from "sonner";
import LiveMap from "@/components/Map/LiveMap";
import { supabase } from "@/lib/supabase";

type ViewTab = "overview" | "agents" | "users" | "audit";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [workers, setWorkers] = useState<WorkerProfile[]>(DUMMY_WORKERS);
  const [liveWorkers, setLiveWorkers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  // Modals
  const [selectedWorker, setSelectedWorker] = useState<WorkerProfile | null>(null);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  
  // Real-time metrics
  const totalRevenue = agents.reduce((sum, a) => sum + a.commission, 0) * 10;
  const activeAgents = agents.filter(a => a.isActive).length;
  const totalWorkers = workers.length;

  useEffect(() => {
    // Load auth from localstorage (simplified bypass)
    const stored = localStorage.getItem("currentUser");

    // Fetch live workers for map
    const fetchMapWorkers = async () => {
      const { data } = await supabase.from('workers').select('*');
      if (data) setLiveWorkers(data);
    };
    fetchMapWorkers();

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'workers' }, () => {
        fetchMapWorkers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const localLogs = localStorage.getItem("dev_audit_logs");
    if (localLogs) {
      setAuditLogs(JSON.parse(localLogs));
    } else {
      setAuditLogs(AUDIT_LOGS);
    }
  }, []);

  const toggleAgentStatus = (id: string) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
    toast.success("Agent status updated");
  };

  const deleteWorker = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this user?")) return;
    setWorkers(prev => prev.filter(w => w.id !== id));
    toast.success("User deleted successfully");
  };

  const overrideKyc = (status: 'verified' | 'rejected') => {
    if (!selectedWorker) return;
    const updatedWorker = { ...selectedWorker, kycStatus: status };
    setSelectedWorker(updatedWorker);
    setWorkers(prev => prev.map(w => w.id === selectedWorker.id ? updatedWorker : w));
    toast.success(`KYC status manually set to ${status}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex">
      {/* ── Sidebar ── */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-md">
            <Shield size={20} />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900 text-lg tracking-tight">God Mode</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Master Admin</p>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1.5">
          {[
            { id: "overview", label: "Global Overview", icon: Activity },
            { id: "agents", label: "Manage Agents", icon: Briefcase },
            { id: "users", label: "Manage Users", icon: Users },
            { id: "audit", label: "System Audit", icon: Ticket },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ViewTab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-slate-100 text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent"
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? "text-slate-900" : "text-slate-400"} />
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={fullLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center"><Shield size={16} /></div>
            <h1 className="font-extrabold text-slate-900">God Mode</h1>
          </div>
          <button onClick={fullLogout} className="text-slate-500 hover:text-slate-900"><LogOut size={20}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar">
          
          {/* ── Overview Tab ── */}
          {activeTab === "overview" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Global Overview</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <Activity className="text-blue-600 mb-4" size={24} />
                  <h3 className="text-4xl font-extrabold text-slate-900">₹{totalRevenue.toLocaleString()}</h3>
                  <p className="text-[11px] font-bold uppercase tracking-widest mt-2 text-slate-500">Total System Revenue</p>
                  <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity text-blue-900"><Activity size={120} /></div>
                </div>
                <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <Briefcase className="text-teal-600 mb-4" size={24} />
                  <h3 className="text-4xl font-extrabold text-slate-900">{activeAgents} <span className="text-lg text-slate-400">/ {agents.length}</span></h3>
                  <p className="text-[11px] font-bold uppercase tracking-widest mt-2 text-slate-500">Active Agents</p>
                  <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity text-teal-900"><Briefcase size={120} /></div>
                </div>
                <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                  <Users className="text-indigo-600 mb-4" size={24} />
                  <h3 className="text-4xl font-extrabold text-slate-900">{totalWorkers}</h3>
                  <p className="text-[11px] font-bold uppercase tracking-widest mt-2 text-slate-500">Total Onboarded Users</p>
                  <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity text-indigo-900"><Users size={120} /></div>
                </div>
              </div>

              {/* ── Live Map Overview ── */}
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <MapPin size={20} className="text-indigo-600" />
                  Live Worker Locations
                </h2>
                <LiveMap workers={liveWorkers} />
              </div>
            </div>
          )}

          {/* ── Agents Tab ── */}
          {activeTab === "agents" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Manage Agents</h2>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Agent Profile</th>
                      <th className="px-6 py-4">Region</th>
                      <th className="px-6 py-4">Performance</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {agents.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold">{a.name.charAt(0)}</div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{a.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{a.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{a.region}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-slate-900" style={{ width: `${Math.min(100, (a.workersAdded / a.monthlyTarget) * 100)}%` }} />
                            </div>
                            <span className="text-xs font-bold text-slate-700">{a.workersAdded}/{a.monthlyTarget}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => toggleAgentStatus(a.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all shadow-sm ${a.isActive ? 'bg-white text-red-600 border-red-200 hover:bg-red-50' : 'bg-slate-900 text-white border-transparent hover:bg-slate-800'}`}
                          >
                            {a.isActive ? "Suspend" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Users Tab ── */}
          {activeTab === "users" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Manage Users (Master Roster)</h2>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <tr>
                      <th className="px-6 py-4">User</th>
                      <th className="px-6 py-4">Trade</th>
                      <th className="px-6 py-4">Linked Agent</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {workers.map(w => (
                      <tr 
                        key={w.id} 
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                        onClick={() => setSelectedWorker(w)}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={w.imageUrl} alt={w.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-sm" />
                            <div>
                              <p className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">{w.name}</p>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">{w.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">{w.trade}</td>
                        <td className="px-6 py-4 text-xs text-slate-500 font-mono bg-slate-50/50">{w.addedByAgentId || "Self"}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity mr-2">View Profile</span>
                            <button
                              onClick={(e) => deleteWorker(e, w.id)}
                              className="p-2 rounded-lg bg-white text-red-500 border border-slate-200 hover:border-red-200 hover:bg-red-50 transition-all shadow-sm"
                            >
                              <Ban size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Audit Logs Tab ── */}
          {activeTab === "audit" && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">System Audit Logs</h2>
                <div className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">Live Monitoring</span>
                </div>
              </div>
              
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    <tr>
                      <th className="px-6 py-4 w-48">Timestamp</th>
                      <th className="px-6 py-4">Action By</th>
                      <th className="px-6 py-4">Event Type</th>
                      <th className="px-6 py-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log, i) => (
                      <tr key={log.id} className={`${i === 0 ? 'bg-blue-50/30' : ''} hover:bg-slate-50 transition-colors`}>
                        <td className="px-6 py-4 text-[11px] font-mono text-slate-500">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                            {log.role === 'System' ? <Activity size={12} className="text-blue-500"/> : <UserCircle size={12} className="text-indigo-500" />}
                            {log.actionBy}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-900">{log.actionType}</span>
                          <p className="text-[10px] text-slate-400 mt-1 font-mono">Target: {log.targetId}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                          {log.details}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── Worker Deep-Dive Modal (Slide-over) ── */}
      {selectedWorker && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm transition-opacity" 
            onClick={() => setSelectedWorker(null)}
          />
          
          {/* Drawer */}
          <div className="relative w-full max-w-2xl h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Worker Profile</h2>
              <button 
                onClick={() => setSelectedWorker(null)} 
                className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-10">
              
              {/* Section 1: Profile Header */}
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <img 
                  src={selectedWorker.imageUrl} 
                  alt={selectedWorker.name} 
                  className="w-24 h-24 rounded-2xl object-cover border border-slate-200 shadow-sm"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-2xl font-extrabold text-slate-900">{selectedWorker.name}</h3>
                      <p className="text-slate-500 font-medium mt-1">{selectedWorker.trade} · {selectedWorker.experience}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg border border-amber-200 font-bold text-sm">
                      <Star size={16} className="fill-amber-500 stroke-amber-500" /> {selectedWorker.rating}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                      <Phone size={16} className="text-slate-400" /> {selectedWorker.phone}
                    </div>
                    <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                      <MapPin size={16} className="text-slate-400" /> {selectedWorker.location}
                    </div>
                    <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                      <Briefcase size={16} className="text-slate-400" /> Linked Agent: {selectedWorker.addedByAgentId || 'Self'}
                    </div>
                    <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
                      <Activity size={16} className="text-slate-400" /> Rate: ₹{selectedWorker.rate}/day
                    </div>
                  </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Section 2: KYC Documentation */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-extrabold text-slate-900 tracking-tight">KYC Documentation</h4>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold border ${selectedWorker.kycStatus === 'verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : selectedWorker.kycStatus === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                    Status: {selectedWorker.kycStatus?.toUpperCase() || 'PENDING'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  {/* Front Side */}
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Aadhaar Front</p>
                    <div 
                      className="aspect-[3/2] w-full rounded-xl border border-slate-200 overflow-hidden cursor-zoom-in group shadow-sm hover:shadow-md transition-shadow relative bg-slate-50"
                      onClick={() => setZoomedImg(selectedWorker.idFrontImg || '')}
                    >
                      <img src={selectedWorker.idFrontImg} alt="ID Front" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors" />
                    </div>
                  </div>
                  {/* Back Side */}
                  <div>
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-2">Aadhaar Back</p>
                    <div 
                      className="aspect-[3/2] w-full rounded-xl border border-slate-200 overflow-hidden cursor-zoom-in group shadow-sm hover:shadow-md transition-shadow relative bg-slate-50"
                      onClick={() => setZoomedImg(selectedWorker.idBackImg || '')}
                    >
                      <img src={selectedWorker.idBackImg} alt="ID Back" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/10 transition-colors" />
                    </div>
                  </div>
                </div>
                
                {/* Admin Override Toggle */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">Admin Override</p>
                    <p className="text-xs text-slate-500 mt-0.5">Manually verify or reject these documents.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => overrideKyc('rejected')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${selectedWorker.kycStatus === 'rejected' ? 'bg-red-600 text-white border-red-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                    >
                      Reject
                    </button>
                    <button 
                      onClick={() => overrideKyc('verified')}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${selectedWorker.kycStatus === 'verified' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                    >
                      Verify
                    </button>
                  </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Section 3: Recent Work History */}
              <div className="space-y-4">
                <h4 className="text-lg font-extrabold text-slate-900 tracking-tight">Recent Work History</h4>
                
                {(!selectedWorker.recentJobs || selectedWorker.recentJobs.length === 0) ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                    <p className="text-sm text-slate-500 font-medium">No recent jobs logged for this worker.</p>
                  </div>
                ) : (
                  <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                    {selectedWorker.recentJobs.map((job, idx) => (
                      <div key={job.jobId} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        {/* Timeline marker */}
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-100 text-slate-400 group-hover:bg-slate-900 group-hover:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 transition-colors z-10">
                          <CheckCircle2 size={16} />
                        </div>
                        {/* Card */}
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 bg-white shadow-sm group-hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{job.date}</span>
                            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${job.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                              {job.status}
                            </span>
                          </div>
                          <h5 className="font-bold text-slate-900 text-sm mb-1">{job.task}</h5>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                            <span className="text-xs font-medium text-slate-600">Client: {job.customer}</span>
                            {job.status === 'Completed' && (
                              <span className="flex items-center gap-1 text-xs font-bold text-slate-900">
                                <Star size={12} className="fill-amber-400 stroke-amber-400" /> {job.rating}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Bottom padding for scrollability */}
              <div className="h-8"></div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for zooming KYC images */}
      {zoomedImg && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4 cursor-zoom-out"
          onClick={() => setZoomedImg(null)}
        >
          <img 
            src={zoomedImg} 
            alt="Zoomed KYC" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
          />
          <button 
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
            onClick={() => setZoomedImg(null)}
          >
            <X size={24} />
          </button>
        </div>
      )}
    </div>
  );
}

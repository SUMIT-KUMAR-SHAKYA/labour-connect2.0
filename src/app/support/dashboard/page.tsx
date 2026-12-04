"use client";

import { useState, useEffect } from "react";
import {
  LogOut,
  Search,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Send,
  Ticket as TicketIcon
} from "lucide-react";
import { fullLogout } from "@/lib/auth-utils";
import { TICKETS, AUDIT_LOGS, Ticket, AuditLog } from "@/lib/mockData";

export default function SupportDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [currentUser, setCurrentUser] = useState<{id: string, role: string} | null>(null);

  useEffect(() => {
    // Load from local storage or initialize from mock
    const localTickets = localStorage.getItem("dev_tickets");
    if (localTickets) {
      setTickets(JSON.parse(localTickets));
    } else {
      setTickets(TICKETS);
      localStorage.setItem("dev_tickets", JSON.stringify(TICKETS));
    }

    const localLogs = localStorage.getItem("dev_audit_logs");
    if (localLogs) {
      setAuditLogs(JSON.parse(localLogs));
    } else {
      setAuditLogs(AUDIT_LOGS);
      localStorage.setItem("dev_audit_logs", JSON.stringify(AUDIT_LOGS));
    }
    
    const localUser = localStorage.getItem("currentUser");
    if (localUser) {
      setCurrentUser(JSON.parse(localUser));
    } else {
      setCurrentUser({ id: "SUPPORT01", role: "support" });
    }
  }, []);

  const saveTickets = (updatedTickets: Ticket[]) => {
    setTickets(updatedTickets);
    localStorage.setItem("dev_tickets", JSON.stringify(updatedTickets));
  };

  const saveLogs = (updatedLogs: AuditLog[]) => {
    setAuditLogs(updatedLogs);
    localStorage.setItem("dev_audit_logs", JSON.stringify(updatedLogs));
  };

  const logAction = (actionType: string, targetId: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}`,
      actionBy: currentUser?.id || "SUPPORT01",
      role: "Support",
      actionType,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    saveLogs([newLog, ...auditLogs]);
  };

  const handleResolve = () => {
    if (!selectedTicket) return;
    
    const updatedTickets = tickets.map(t => 
      t.id === selectedTicket.id 
        ? { ...t, status: 'Resolved' as const, resolutionNotes, resolvedAt: new Date().toISOString() }
        : t
    );
    saveTickets(updatedTickets);
    logAction("RESOLVE_TICKET", selectedTicket.id, `Ticket resolved with notes: ${resolutionNotes}`);
    setSelectedTicket(null);
    setResolutionNotes("");
  };

  const handleStatusChange = (status: 'Open' | 'In Progress') => {
    if (!selectedTicket) return;
    
    const updatedTickets = tickets.map(t => 
      t.id === selectedTicket.id ? { ...t, status } : t
    );
    saveTickets(updatedTickets);
    logAction("UPDATE_TICKET_STATUS", selectedTicket.id, `Ticket status changed to ${status}`);
    setSelectedTicket({ ...selectedTicket, status });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* ── Top Nav ── */}
      <nav className="bg-teal-900 text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-800 flex items-center justify-center font-black text-sm shadow border border-teal-700">
            LC
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">LabourConnect</p>
            <p className="text-teal-400 text-[11px]">Support Desk</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-teal-200 text-sm">
            {currentUser ? `Agent: ${currentUser.id}` : "Loading..."}
          </span>
          <button
            onClick={fullLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-teal-700 text-teal-300 hover:text-white hover:border-teal-500 text-sm transition-all"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </nav>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col sm:flex-row gap-6 overflow-hidden h-[calc(100vh-70px)]">
        
        {/* ── Kanban Columns ── */}
        <div className="flex-1 flex gap-6 overflow-x-auto custom-scrollbar pb-4 h-full">
          {(["Open", "In Progress", "Resolved"] as const).map(status => (
            <div key={status} className="flex-1 min-w-[300px] flex flex-col bg-slate-100 rounded-2xl p-4 border border-slate-200 h-full">
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-bold text-slate-700 flex items-center gap-2">
                  {status === "Open" && <AlertCircle size={16} className="text-red-500" />}
                  {status === "In Progress" && <Clock size={16} className="text-amber-500" />}
                  {status === "Resolved" && <CheckCircle2 size={16} className="text-emerald-500" />}
                  {status}
                </h3>
                <span className="bg-slate-200 text-slate-600 text-xs font-bold px-2 py-1 rounded-lg">
                  {tickets.filter(t => t.status === status).length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                {tickets.filter(t => t.status === status).map(ticket => (
                  <div
                    key={ticket.id}
                    onClick={() => setSelectedTicket(ticket)}
                    className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-teal-400 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{ticket.id}</span>
                      <span className="text-[10px] text-slate-400">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-teal-700 transition-colors">{ticket.issueType}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2">{ticket.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider ${ticket.userRole === 'worker' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-purple-50 text-purple-600 border-purple-200'}`}>
                        {ticket.userRole}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Ticket Action Modal ── */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-3xl">
              <div>
                <h2 className="text-xl font-black text-slate-900">{selectedTicket.issueType}</h2>
                <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
                  <TicketIcon size={14} /> {selectedTicket.id} · <span className="capitalize">{selectedTicket.userRole}</span>: {selectedTicket.userId}
                </p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedTicket.description}</p>
                <p className="text-xs text-slate-400 mt-4">Opened on {new Date(selectedTicket.createdAt).toLocaleString()}</p>
              </div>

              {selectedTicket.status !== 'Resolved' && (
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => handleStatusChange('Open')}
                    className={`flex-1 py-2 text-sm font-bold rounded-xl border transition-all ${selectedTicket.status === 'Open' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                  >
                    Set Open
                  </button>
                  <button
                    onClick={() => handleStatusChange('In Progress')}
                    className={`flex-1 py-2 text-sm font-bold rounded-xl border transition-all ${selectedTicket.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                  >
                    Set In Progress
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Resolution Notes</label>
                {selectedTicket.status === 'Resolved' ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-800 text-sm">
                    {selectedTicket.resolutionNotes}
                  </div>
                ) : (
                  <textarea
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Enter notes before resolving..."
                    className="w-full h-32 bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-900 focus:outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 resize-none"
                  />
                )}
              </div>
            </div>

            {selectedTicket.status !== 'Resolved' && (
              <div className="p-6 border-t border-slate-100 flex gap-4">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="flex-1 py-3 rounded-full border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all"
                >
                  Close
                </button>
                <button
                  onClick={handleResolve}
                  disabled={!resolutionNotes}
                  className="flex-1 py-3 rounded-full bg-teal-600 text-white font-bold hover:bg-teal-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <CheckCircle2 size={18} /> Resolve Ticket
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Toaster } from "sonner";
import AdminSidebar from "@/components/admin/AdminSidebar";
import KpiCards from "@/components/admin/KpiCards";
import BookingsTable from "@/components/admin/BookingsTable";
import WorkersPanel from "@/components/admin/WorkersPanel";
import BlacklistPanel from "@/components/admin/BlacklistPanel";
import SupportInbox from "@/components/admin/SupportInbox";

export type AdminView = "overview" | "bookings" | "workers" | "blacklist" | "support";

export default function AdminPage() {
    const [activeView, setActiveView] = useState<AdminView>("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div
            className="min-h-screen flex"
            style={{ background: "#020617", color: "#f1f5f9" }}
        >
            <Toaster richColors position="top-right" theme="dark" />

            {/* Sidebar */}
            <AdminSidebar
                activeView={activeView}
                onNavigate={(v) => { setActiveView(v); setSidebarOpen(false); }}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/60 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <div className="flex-1 min-w-0 md:ml-64">
                {/* Top bar */}
                <header
                    className="sticky top-0 z-20 h-14 flex items-center gap-4 px-4 md:px-6 border-b"
                    style={{
                        background: "rgba(2, 6, 23, 0.9)",
                        borderColor: "rgba(255,255,255,0.06)",
                        backdropFilter: "blur(12px)",
                    }}
                >
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="md:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                        aria-label="Open menu"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>
                    <div className="flex-1">
                        <h1 className="text-sm font-semibold text-white capitalize">{activeView}</h1>
                        <p className="text-[10px] text-slate-500 mt-0.5">LabourConnect Admin Portal</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[11px] text-slate-400">Live</span>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 md:p-6 space-y-6">
                    {(activeView === "overview" || activeView === "bookings") && (
                        <KpiCards />
                    )}

                    {activeView === "overview" && (
                        <div className="space-y-2">
                            <h2 className="text-slate-400 text-xs uppercase tracking-widest font-semibold">Live Bookings Feed</h2>
                            <BookingsTable />
                        </div>
                    )}

                    {activeView === "bookings" && <BookingsTable />}
                    {activeView === "workers" && <WorkersPanel />}
                    {activeView === "blacklist" && <BlacklistPanel />}
                    {activeView === "support" && <SupportInbox />}
                </main>
            </div>
        </div>
    );
}

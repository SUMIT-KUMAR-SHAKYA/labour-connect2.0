"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { supabase } from "@/supabaseClient";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import WorkerMarquee, { Worker } from "@/components/WorkerMarquee";
import Categories from "@/components/Categories";
import JoinModal from "@/components/JoinModal";
import Footer from "@/components/Footer";
import AgentLogin from "@/components/AgentLogin";
import AdminDashboard from "@/components/AdminDashboard";
import BookNowModal from "@/components/BookNowModal";
import WorkerSearch from "@/components/WorkerSearch";
import SupportModal from "@/components/SupportModal";

// Dynamic Import with explicit Loading state to prevent flash
const Preloader = dynamic(() => import("@/components/Preloader"), {
    ssr: false,
    loading: () => <div className="fixed inset-0 bg-[#020617] z-[999]" />
});

const LS_KEY = "lc_workers_v2";

export default function Home() {
    const [mounted, setMounted] = useState(false);
    const [preloaderDone, setPreloaderDone] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [workers, setWorkers] = useState<Worker[]>([]);

    const [joinOpen, setJoinOpen] = useState(false);
    const [agentOpen, setAgentOpen] = useState(false);
    const [adminOpen, setAdminOpen] = useState(false);
    const [bookingWorker, setBookingWorker] = useState<Worker | null>(null);
    const [supportWorker, setSupportWorker] = useState<Worker | null>(null);

    const [agentId, setAgentId] = useState<string | undefined>();
    const [agentName, setAgentName] = useState<string | undefined>();
    const [workersLoading, setWorkersLoading] = useState(true);

    // 1. Unified Hydration & Data Loading
    useEffect(() => {
        setMounted(true);
        const theme = localStorage.getItem("lc-theme");
        if (theme === "light") setDarkMode(false);

        // Data loading safely on client: start with localStorage
        const raw = localStorage.getItem(LS_KEY);
        let localWorkers: Worker[] = [];
        if (raw) {
            try { localWorkers = JSON.parse(raw); }
            catch (e) { console.error("Data load error", e); }
        }

        // Fetch active workers from Supabase and merge
        supabase
            .from("workers")
            .select("id, name, category, phone, agent_id, agent_name, rating, is_active")
            .eq("is_active", true)
            .order("created_at", { ascending: false })
            .then(({ data, error }) => {
                if (!error && data) {
                    const dbWorkers: Worker[] = data.map((w: any) => ({
                        id: w.id,
                        name: w.name,
                        role: w.category || "General Worker",
                        rating: w.rating || 4.5,
                        reviews: Math.floor(Math.random() * 80) + 10,
                        tag: "✅ Verified",
                        phone: w.phone,
                        agentId: w.agent_id,
                        agentName: w.agent_name,
                    }));
                    // Merge DB workers first (admins control them), then any
                    // locally registered workers that aren't already in DB
                    const dbIds = new Set(dbWorkers.map((w) => w.id));
                    const localOnly = localWorkers.filter((w) => !dbIds.has(w.id));
                    setWorkers([...dbWorkers, ...localOnly]);
                } else {
                    // Supabase unavailable — fall back to localStorage
                    setWorkers(localWorkers);
                }
                setWorkersLoading(false);
            });

        // Real-time listener for instant profile updates
        const channel = supabase
            .channel("public-workers-updates")
            .on(
                "postgres_changes",
                { event: "UPDATE", schema: "public", table: "workers" },
                (payload) => {
                    const updatedDbWorker = payload.new as any;
                    
                    setWorkers((prev) => {
                        // If the worker was deactivated, remove them from the UI instantly
                        if (updatedDbWorker.is_active === false) {
                            return prev.filter((w) => w.id !== updatedDbWorker.id);
                        }

                        // Otherwise update their details
                        return prev.map((w) => {
                            if (w.id === updatedDbWorker.id) {
                                return {
                                    ...w,
                                    name: updatedDbWorker.name,
                                    role: updatedDbWorker.category || w.role,
                                    phone: updatedDbWorker.phone,
                                };
                            }
                            return w;
                        });
                    });
                }
            )
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, []);

    // 2. Global Key Listener for Admin (Shift + A)
    useEffect(() => {
        if (!mounted) return;
        const handler = (e: KeyboardEvent) => {
            // Check for Shift + A specifically
            if (e.shiftKey && (e.key === "A" || e.key === "a")) {
                setAdminOpen(true);
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [mounted]);

    // 3. Style Sync
    useEffect(() => {
        if (!mounted) return;
        document.body.style.backgroundColor = darkMode ? "#020617" : "#f8fafc";
        document.body.style.color = darkMode ? "#f1f5f9" : "#0f172a";
    }, [darkMode, mounted]);

    const toggleDark = useCallback(() => {
        setDarkMode((prev) => {
            const next = !prev;
            localStorage.setItem("lc-theme", next ? "dark" : "light");
            return next;
        });
    }, []);

    const handleRegister = useCallback((worker: Worker) => {
        setWorkers((prev) => {
            const updated = [worker, ...prev];
            localStorage.setItem(LS_KEY, JSON.stringify(updated));
            return updated;
        });
    }, []);

    if (!mounted) return <div className="min-h-screen bg-[#020617]" />;

    return (
        <div className={`min-h-screen ${darkMode ? "dark" : ""}`} style={{ background: darkMode ? "#020617" : "#f8fafc" }}>

            {/* Preloader - Only renders on client */}
            {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

            {/* Main Wrapper - Hidden until preloader finishes */}
            <main style={{
                opacity: preloaderDone ? 1 : 0,
                visibility: preloaderDone ? "visible" : "hidden",
                transition: "opacity 0.8s ease-in-out"
            }}>

                {/* Agent Sticky Banner */}
                {agentId && (
                    <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 py-2 text-[10px] md:text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-red-600 shadow-lg">
                        <span>🤝 AGENT: {agentName} ({agentId})</span>
                        <div className="flex gap-2">
                            <button onClick={() => setJoinOpen(true)} className="bg-white/20 px-2 py-1 rounded">Register New</button>
                            <button onClick={() => { setAgentId(undefined); setAgentName(undefined); }} className="bg-black/20 px-2 py-1 rounded">Logout</button>
                        </div>
                    </div>
                )}

                <div style={{ paddingTop: agentId ? "40px" : "0" }}>
                    <Navbar
                        darkMode={darkMode}
                        toggleDark={toggleDark}
                        onJoinNow={() => agentId ? setJoinOpen(true) : setAgentOpen(true)}
                        onPublicJoin={() => setJoinOpen(true)}
                    />

                    <Hero darkMode={darkMode} onJoinNow={() => setJoinOpen(true)} />

                    <div className="relative z-[50] mx-auto w-full px-4 -mb-10 mt-8 mb-4 lg:-mb-16">
                        <WorkerSearch 
                            onSelectWorker={(w) => setBookingWorker(w)} 
                            onSupportWorker={(w) => setSupportWorker(w)}
                        />
                    </div>

                    {/* WorkerMarquee — shows skeletons while Supabase fetch is in-flight */}
                    <WorkerMarquee
                        workers={workers}
                        darkMode={darkMode}
                        onJoinNow={() => setJoinOpen(true)}
                        onBookNow={(w) => setBookingWorker(w)}
                        onSupport={(w) => setSupportWorker(w)}
                        isLoading={workersLoading}
                    />

                    <Categories darkMode={darkMode} />
                    <Footer darkMode={darkMode} onAdminClick={() => setAdminOpen(true)} />
                </div>
            </main>

            {/* Modals Containers */}
            <JoinModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} onRegister={handleRegister} darkMode={darkMode} agentId={agentId} agentName={agentName} />
            <AgentLogin isOpen={agentOpen} onClose={() => setAgentOpen(false)} onLogin={(id, name) => { setAgentId(id); setAgentName(name); setJoinOpen(true); }} />
            <AdminDashboard isOpen={adminOpen} onClose={() => setAdminOpen(false)} workers={workers} />
            <BookNowModal worker={bookingWorker} onClose={() => setBookingWorker(null)} />
            <SupportModal worker={supportWorker} onClose={() => setSupportWorker(null)} />
        </div>
    );
}
"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Categories from "@/components/Categories";
import PriceEstimator from "@/components/PriceEstimator";
import CustomerReviews from "@/components/CustomerReviews";
import JoinModal from "@/components/JoinModal";
import Footer from "@/components/Footer";
import AgentLogin from "@/components/AgentLogin";
import AdminDashboard from "@/components/AdminDashboard";
import Preloader from "@/components/Preloader";
import { Worker } from "@/components/WorkerMarquee";

export default function Home() {
    const [mounted, setMounted] = useState(false);
    const [preloaderDone, setPreloaderDone] = useState(false);
    const [theme, setTheme] = useState("light");

    const [joinOpen, setJoinOpen] = useState(false);
    const [agentOpen, setAgentOpen] = useState(false);
    const [adminOpen, setAdminOpen] = useState(false);

    const [agentId, setAgentId] = useState<string | undefined>();
    const [agentName, setAgentName] = useState<string | undefined>();

    // Admin dashboard still needs a workers list for management purposes
    // We keep a lightweight fetch ONLY for the AdminDashboard modal (not rendered on page)
    const [adminWorkers, setAdminWorkers] = useState<Worker[]>([]);

    useEffect(() => {
        setMounted(true);

        const storedTheme = localStorage.getItem("lc-theme") || "light";
        setTheme(storedTheme);
        if (storedTheme === "dark") {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }

        // Fetch workers ONLY for the Admin Dashboard panel (not displayed on home page)
        fetch('/api/worker')
            .then(res => res.json())
            .then(json => {
                if (json.success) {
                    const mapped: Worker[] = json.data.map((w: any) => ({
                        id: w._id,
                        name: w.name,
                        role: w.role,
                        rating: w.rating || 4.5,
                        reviews: w.reviews || 10,
                        tag: w.tag || "Verified",
                        phone: w.phone,
                        price: w.price,
                        is_live: w.isAvailable,
                        registeredBy: w.registeredBy,
                        isVerified: w.isVerified,
                        isAvailable: w.isAvailable,
                        city: w.city,
                        state: w.state,
                        image: w.image,
                    }));
                    setAdminWorkers(mapped);
                }
            })
            .catch(() => {});
    }, []);

    const toggleDark = useCallback(() => {
        setTheme((prev) => {
            const nextMode = prev === "light" ? "dark" : "light";
            localStorage.setItem("lc-theme", nextMode);
            document.documentElement.classList.toggle("dark", nextMode === "dark");
            return nextMode;
        });
    }, []);

    // JoinModal needs this to update admin list in real time when a worker registers
    const handleRegister = useCallback((worker: Worker) => {
        setAdminWorkers((prev) => [worker, ...prev]);
    }, []);

    if (!mounted) return <div className="min-h-screen bg-background" />;

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors overflow-hidden">
            {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

            <main
                className={`transition-opacity duration-1000 ${preloaderDone ? "opacity-100" : "opacity-0"}`}
                style={{ visibility: preloaderDone ? "visible" : "hidden" }}
            >
                {/* Agent Mode Banner */}
                {agentId && (
                    <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 py-2 text-[10px] font-black tracking-widest text-white bg-primary shadow-sm uppercase">
                        <span>Agency Mode: {agentName} ({agentId})</span>
                        <div className="flex gap-4">
                            <button onClick={() => setJoinOpen(true)} className="hover:underline">Register New</button>
                            <button onClick={() => { setAgentId(undefined); setAgentName(undefined); }} className="hover:underline">Logout</button>
                        </div>
                    </div>
                )}

                <div style={{ paddingTop: agentId ? "36px" : "0" }}>
                    <Navbar
                        darkMode={theme === "dark"}
                        toggleDark={toggleDark}
                        onJoinNow={() => agentId ? setJoinOpen(true) : setAgentOpen(true)}
                        onPublicJoin={() => setJoinOpen(true)}
                    />

                    <Hero
                        darkMode={theme === "dark"}
                        onJoinNow={() => setJoinOpen(true)}
                    />

                    <Categories darkMode={theme === "dark"} />

                    <PriceEstimator />

                    {/* ── Customer Reviews Marquee (replaces Worker grid) ── */}
                    <CustomerReviews darkMode={theme === "dark"} />

                    <Footer darkMode={theme === "dark"} onAdminClick={() => setAdminOpen(true)} />
                </div>
            </main>

            {/* Modals */}
            <JoinModal
                isOpen={joinOpen}
                onClose={() => setJoinOpen(false)}
                onRegister={handleRegister}
                darkMode={theme === "dark"}
                agentId={agentId}
                agentName={agentName}
            />
            <AgentLogin
                isOpen={agentOpen}
                onClose={() => setAgentOpen(false)}
                onLogin={(id, name) => { setAgentId(id); setAgentName(name); setJoinOpen(true); }}
            />
            {/* Admin Dashboard uses its own internal fetch — adminWorkers passed for instant display */}
            <AdminDashboard isOpen={adminOpen} onClose={() => setAdminOpen(false)} workers={adminWorkers} />
        </div>
    );
}
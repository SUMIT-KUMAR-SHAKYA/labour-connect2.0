"use client";

import { useEffect, useState } from "react";
import AdminDashboard from "@/components/AdminDashboard";
import { Worker } from "@/components/WorkerMarquee";

export default function AdminPage() {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch real-time worker data for the dashboard
        fetch('/api/worker')
            .then(res => res.json())
            .then(json => {
                if (json.success) {
                    const dbWorkers: Worker[] = json.data.map((w: any) => ({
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
                        city: w.city,
                        state: w.state
                    }));
                    setWorkers(dbWorkers);
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
                <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
                <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-xs">Synchronizing Control Center...</p>
            </div>
        );
    }

    // By not passing 'isOpen' or 'onClose', AdminDashboard renders as a standalone full page
    return <AdminDashboard workers={workers} />;
}

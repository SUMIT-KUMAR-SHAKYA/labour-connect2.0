"use client";

import { motion } from "framer-motion";
import WorkerCard from "./WorkerCard";
import { IWorker } from "@/models/Worker";

export interface Worker {
    id: any;
    name: string;
    role: string;
    rating: number;
    reviews: number;
    tag: string;
    phone?: string;
    price?: number;
    is_live?: boolean;
    registeredBy?: 'self' | 'agent';
    isVerified?: boolean;
    isAvailable?: boolean;
    city?: string;
    state?: string;
    image?: string;
    agentId?: string;
    agentName?: string;
}

interface WorkerGridProps {
    workers: any[];
    onJoinNow: () => void;
    onBookNow?: () => void;
    isLoading?: boolean;
}

const DEFAULT_WORKERS: any[] = [
    { _id: "1", name: "Rajesh Kumar", role: "Master Electrician", rating: 4.9, reviews: 312, tag: "Top Rated", phone: "+91 98765 43210", price: 550, isAvailable: true, location: "Delhi, DL" },
    { _id: "2", name: "Sunita Devi", role: "Interior Painter", rating: 4.8, reviews: 198, tag: "Expert", phone: "+91 96543 21098", price: 800, isAvailable: true, location: "Nagpur, MH" },
    { _id: "3", name: "Mohan Lal", role: "Plumber", rating: 4.7, reviews: 245, tag: "Verified", phone: "+91 99887 76655", price: 450, isAvailable: false, location: "Pune, MH" },
    { _id: "4", name: "Priya Patel", role: "Carpenter", rating: 4.9, reviews: 167, tag: "Premium", phone: "+91 91234 56789", price: 1200, isAvailable: true, location: "Mumbai, MH" },
];

export default function WorkerMarquee({ workers, onJoinNow, isLoading }: WorkerGridProps) {
    const activeWorkers = (workers && workers.length > 0) ? workers : DEFAULT_WORKERS;

    return (
        <section id="workers" className="py-32 px-4 bg-background">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-20">
                    <p className="text-primary text-sm font-black tracking-widest uppercase mb-4">Verified Professionals</p>
                    <h2 className="text-4xl md:text-6xl font-black text-foreground mb-6 tracking-tighter italic">
                        Hire Trusted <span className="text-primary">Local Talent</span>
                    </h2>
                    <p className="text-muted-foreground text-xl max-w-2xl mx-auto mb-10 font-bold opacity-60">
                        Stop searching and start hiring. Our professionals are vetted for quality and safety across the ecosystem.
                    </p>
                    <button onClick={onJoinNow} className="px-10 py-4 rounded-[20px] bg-primary text-white text-sm font-black uppercase tracking-widest shadow-2xl shadow-primary/20 hover:scale-[1.05] active:scale-95 transition-all" >
                        + Join as a Specialist
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {activeWorkers.map((w, i) => (
                        <WorkerCard key={`w-${w._id || w.id}-${i}`} worker={w} theme="light" />
                    ))}
                </div>
            </div>
        </section>
    );
}

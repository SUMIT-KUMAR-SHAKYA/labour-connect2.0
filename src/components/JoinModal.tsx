"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Wrench, Phone, CheckCircle, Zap, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

interface JoinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRegister: (worker: any) => void;
    darkMode: boolean;
    agentId?: string;
    agentName?: string;
}

const SKILLS = [
    "Electrician", "Plumber", "Carpenter", "Painter",
    "Mason", "Welder", "AC Technician", "House Cleaner",
    "Security Guard", "Cook / Chef", "Driver", "Gardener",
    "Delivery Worker", "Other",
];

const STATE_CITY_MAP: Record<string, string[]> = {
    "Delhi": ["Delhi"],
    "Maharashtra": ["Mumbai", "Pune", "Nagpur"],
    "Karnataka": ["Bangalore", "Mysore"],
    "Haryana": ["Gurgaon", "Faridabad", "Panipat"],
    "Uttar Pradesh": ["Noida", "Ghaziabad", "Lucknow"],
};

export default function JoinModal({
    isOpen,
    onClose,
    onRegister,
    darkMode,
    agentId,
    agentName,
}: JoinModalProps) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [skill, setSkill] = useState("");
    const [customSkill, setCustomSkill] = useState("");
    const [phone, setPhone] = useState("");
    const [state, setState] = useState("");
    const [city, setCity] = useState("");
    const [image, setImage] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const reset = () => {
        setName(""); setSkill(""); setCustomSkill(""); setPhone("");
        setState(""); setCity(""); setImage("");
        setSubmitted(false);
    };

    const handleClose = () => { if (!loading) { reset(); onClose(); } };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const finalSkill = skill === "Other" ? customSkill : skill;
        if (!name.trim() || !finalSkill.trim() || !state || !city) return;

        setLoading(true);

        try {
            const workerData = {
                name: name.trim(),
                role: finalSkill.trim(),
                phone: phone.trim(),
                image: image.trim() || "/placeholder-worker.png",
                state,
                city,
                location: `${city}, ${state}`,
                registeredBy: agentId ? 'agent' : 'self',
                price: 450, // Default price
                isAvailable: true,
                rating: 4.5,
                reviews: 10,
                tag: agentId ? "Agent Added" : "Verified"
            };

            const response = await fetch('/api/worker', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(workerData)
            });

            if (!response.ok) throw new Error("Failed to register");

            setSubmitted(true);
            onRegister(workerData);

            setTimeout(() => { 
                reset(); 
                onClose(); 
                router.push('/find-workers');
            }, 2000);

        } catch (err: any) {
            console.error("Registration error:", err.message);
            alert("Error: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence mode="wait">
            {isOpen && (
                <motion.div
                    key="modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
                    onClick={handleClose}
                >
                    <motion.div
                        key="modal-box"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-8">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center">
                                    <Zap className="text-teal-500" size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {agentId ? "Agent Registration" : "Join as Worker"}
                                    </h2>
                                    <p className="text-slate-400 text-xs">Complete your profile to start receiving work.</p>
                                </div>
                            </div>

                            {submitted ? (
                                <motion.div className="py-10 text-center">
                                    <CheckCircle className="text-teal-500 mx-auto mb-4" size={48} />
                                    <h3 className="text-white font-bold text-lg">Registration Successful!</h3>
                                    <p className="text-slate-400 text-sm">Redirecting to search page...</p>
                                </motion.div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Full Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="John Doe"
                                            required
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Profile Picture (URL)</label>
                                        <input
                                            type="text"
                                            value={image}
                                            onChange={(e) => setImage(e.target.value)}
                                            placeholder="https://..."
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Phone Number</label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="10-digit mobile number"
                                            required
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Category</label>
                                        <select
                                            value={skill}
                                            onChange={(e) => setSkill(e.target.value)}
                                            required
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                        >
                                            <option value="">Select Category</option>
                                            {SKILLS.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>

                                    {skill === "Other" && (
                                        <input
                                            type="text"
                                            value={customSkill}
                                            onChange={(e) => setCustomSkill(e.target.value)}
                                            placeholder="Specify skill..."
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                        />
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">State</label>
                                            <select
                                                value={state}
                                                onChange={(e) => { setState(e.target.value); setCity(""); }}
                                                required
                                                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50"
                                            >
                                                <option value="">State</option>
                                                {Object.keys(STATE_CITY_MAP).map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">City</label>
                                            <select
                                                value={city}
                                                onChange={(e) => setCity(e.target.value)}
                                                disabled={!state}
                                                required
                                                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-teal-500/50 disabled:opacity-50"
                                            >
                                                <option value="">City</option>
                                                {(STATE_CITY_MAP[state] || []).map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-teal-900/20"
                                    >
                                        {loading ? "Registering..." : (agentId ? "Add Worker" : "Register Now")}
                                    </button>
                                </form>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

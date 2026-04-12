"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, MapPin, ChevronDown, Loader2, SlidersHorizontal, Bell, ChevronRight } from "lucide-react";
import WorkerCard from "@/components/WorkerCard";
import Footer from "@/components/Footer";
import { IWorker } from "@/models/Worker";
import { motion } from "framer-motion";
import Link from "next/link";

const stateCityMap: Record<string, string[]> = {
    "Delhi": ["Delhi", "New Delhi"],
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik"],
    "Karnataka": ["Bangalore", "Mysore", "Mangalore"],
    "Haryana": ["Gurgaon", "Faridabad", "Panipat"],
    "Uttar Pradesh": ["Noida", "Ghaziabad", "Lucknow", "Agra"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara"],
    "Telangana": ["Hyderabad", "Secunderabad"],
    "Tamil Nadu": ["Chennai", "Coimbatore"],
    "Rajasthan": ["Jaipur", "Jodhpur"],
    "West Bengal": ["Kolkata", "Howrah"],
};

const CATEGORIES = ["Electrician", "Painter", "Plumber", "Carpenter", "Mason", "Cleaner", "Welder", "AC Technician", "Cook", "Gardener", "Security Guard", "Driver"];
// Worker specialization quick-filters (checkboxes)
const WORKER_SPECIALIZATIONS = ["Electrician", "Plumber", "Painter", "Carpenter", "Cook", "Gardener"];

export default function SearchPage() {
    const [dbWorkers, setDbWorkers] = useState<IWorker[]>([]);
    const [loading, setLoading] = useState(true);
    const [locationActive, setLocationActive] = useState(false);
    const [selectedState, setSelectedState] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedWorkerTypes, setSelectedWorkerTypes] = useState<string[]>([]);

    useEffect(() => {
        document.documentElement.classList.remove("dark");
        const load = async () => {
            try {
                const res = await fetch("/api/worker");
                const json = await res.json();
                if (json.success) setDbWorkers(json.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const filteredWorkers = useMemo(() => {
        return dbWorkers.filter(w => {
            const matchesState = !selectedState || selectedState === "All States" || w.state === selectedState;
            const matchesCity = !selectedCity || selectedCity === "All Cities" || w.city === selectedCity;
            const matchesCategory = !selectedCategory || selectedCategory === "All Categories" || w.role.toLowerCase() === selectedCategory.toLowerCase();
            const matchesSearch = !searchQuery || w.name.toLowerCase().includes(searchQuery.toLowerCase()) || w.role.toLowerCase().includes(searchQuery.toLowerCase());
            // Checkbox specialization filter — only active if at least one is checked
            const matchesSpecialization = selectedWorkerTypes.length === 0 || selectedWorkerTypes.some(t => w.role.toLowerCase() === t.toLowerCase());
            return matchesState && matchesCity && matchesCategory && matchesSearch && matchesSpecialization;
        });
    }, [dbWorkers, selectedState, selectedCity, selectedCategory, searchQuery, selectedWorkerTypes]);

    const toggleWorkerType = (type: string) => {
        setSelectedWorkerTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
    };

    const handleUseLocation = () => {
        if (!navigator.geolocation) {
            setLocationActive(true); // fallback for unsupported browsers
            return;
        }
        navigator.geolocation.getCurrentPosition(
            () => setLocationActive(true),
            () => setLocationActive(true), // also activate on denial (simulated nearby)
            { timeout: 8000 }
        );
    };

    return (
        <div className="min-h-screen bg-[#F0F4F8] font-sans">
            {/* Top Navbar */}
            <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-black text-sm">L</div>
                    <span className="font-black text-slate-800 text-lg tracking-tight">LabourConnect</span>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleUseLocation}
                        className={`flex items-center gap-2 text-[11px] font-black px-4 py-2 rounded-full transition-all border ${
                            locationActive
                                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                    >
                        <MapPin size={13} className={locationActive ? 'text-green-600 animate-pulse' : 'text-blue-500'} />
                        {locationActive ? 'Location Active ✓' : 'Use Current Location'}
                    </button>
                    <button className="relative p-2 text-slate-500 hover:text-slate-800">
                        <Bell size={18} />
                        <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                    </button>
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer hover:text-slate-900">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white text-xs font-black">S</div>
                        Sumit
                        <ChevronDown size={14} className="text-slate-400" />
                    </div>
                </div>
            </header>

            <div className="max-w-[1400px] mx-auto px-6 py-8">
                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-4">Find Professionals</h1>
                    
                    {/* Search Bar */}
                    <div className="relative max-w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search for professionals"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-sm"
                        />
                    </div>
                </div>

                <div className="flex gap-6">
                    {/* Left Filter Panel */}
                    <aside className="w-52 flex-shrink-0">
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                            {/* State */}
                            <div className="mb-5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">State</label>
                                <div className="relative">
                                    <select
                                        value={selectedState}
                                        onChange={e => { setSelectedState(e.target.value); setSelectedCity(""); }}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none appearance-none cursor-pointer focus:border-blue-400 transition-colors"
                                    >
                                        <option value="">All States</option>
                                        {Object.keys(stateCityMap).map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>

                            {/* City */}
                            <div className="mb-5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">City</label>
                                <div className="relative">
                                    <select
                                        value={selectedCity}
                                        onChange={e => setSelectedCity(e.target.value)}
                                        disabled={!selectedState}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none appearance-none cursor-pointer disabled:opacity-40 focus:border-blue-400 transition-colors"
                                    >
                                        <option value="">{selectedState ? "All Cities" : "Select State First"}</option>
                                        {(selectedState ? stateCityMap[selectedState] || [] : []).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>

                            {/* Category */}
                            <div className="mb-5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Category</label>
                                <div className="relative">
                                    <select
                                        value={selectedCategory}
                                        onChange={e => setSelectedCategory(e.target.value)}
                                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none appearance-none cursor-pointer focus:border-blue-400 transition-colors"
                                    >
                                        <option value="">All Categories</option>
                                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                </div>
                            </div>

                            {/* Worker Specialization Checkboxes — real job types only */}
                            <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Specialization</label>
                                <div className="space-y-2.5">
                                    {WORKER_SPECIALIZATIONS.map(type => (
                                        <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
                                            <button
                                                type="button"
                                                onClick={() => toggleWorkerType(type)}
                                                className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all flex-shrink-0 focus:outline-none ${
                                                    selectedWorkerTypes.includes(type)
                                                        ? 'bg-blue-500 border-blue-500'
                                                        : 'border-slate-300 group-hover:border-blue-400 bg-white'
                                                }`}
                                            >
                                                {selectedWorkerTypes.includes(type) && (
                                                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                                                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </button>
                                            <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors select-none">{type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Reset */}
                            {(selectedState || selectedCity || selectedCategory || selectedWorkerTypes.length > 0) && (
                                <button
                                    onClick={() => { setSelectedState(""); setSelectedCity(""); setSelectedCategory(""); setSelectedWorkerTypes([]); setSearchQuery(""); }}
                                    className="mt-5 w-full text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-700 transition-colors py-2 border border-blue-200 rounded-lg hover:bg-blue-50"
                                >
                                    Reset Filters
                                </button>
                            )}
                        </div>

                        {/* Stats */}
                        <div className="mt-4 bg-blue-600 rounded-2xl p-4 text-white">
                            <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1">Live Network</p>
                            <p className="text-2xl font-black">{dbWorkers.length}</p>
                            <p className="text-[10px] font-bold opacity-70">Professionals active</p>
                            {filteredWorkers.length !== dbWorkers.length && (
                                <p className="text-[9px] font-black mt-1 text-blue-200">{filteredWorkers.length} match filters</p>
                            )}
                        </div>
                    </aside>

                    {/* Results Area */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-40 gap-4">
                                <Loader2 className="animate-spin text-blue-500" size={48} />
                                <p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Loading Professionals...</p>
                            </div>
                        ) : filteredWorkers.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-40 gap-4 bg-white rounded-2xl border border-slate-200">
                                <Search size={48} className="text-slate-200" />
                                <p className="text-lg font-black text-slate-700">No Professionals Found</p>
                                <p className="text-sm text-slate-400">Try adjusting or resetting your filters.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {filteredWorkers.map((worker, i) => {
                                    const key = worker._id || (worker as any).id || `w-${i}`;
                                    return (
                                        <motion.div
                                            key={key}
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.04 }}
                                        >
                                            <WorkerCard worker={worker} theme="light" userLocationActive={locationActive} />
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer darkMode={false} />
        </div>
    );
}

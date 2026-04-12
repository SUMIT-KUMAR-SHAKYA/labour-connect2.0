"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
    Copy, 
    ArrowLeft, 
    CalendarCheck, 
    Clock, 
    IndianRupee, 
    User, 
    Phone, 
    MapPin, 
    Eye,
    CheckCircle2,
    Clock4,
    Wrench,
    Save
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import BackButton from "@/components/BackButton";

export default function CustomerProfile() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "Customer";
    const customerId = user?.id?.slice(0, 8).toUpperCase() || "CU84920";

    // Temporarily disabled redirect for UI testing without auth
    /* 
    useEffect(() => {
        if (!loading && !user) {
            router.push("/");
        }
    }, [user, loading, router]);
    */

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center text-slate-900 dark:text-white gap-4 transition-colors">
                <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
                <p className="font-semibold text-lg tracking-wide">Loading Dashboard...</p>
            </div>
        );
    }

    const activeBookings = [
        { id: "B-101", worker: "Mohan Singh", category: "Plumber", status: "Pending", date: "April 12, 2026", price: "₹450" },
        { id: "B-102", worker: "Sunita Devi", category: "Painter", status: "Completed", date: "April 10, 2026", price: "₹800" },
        { id: "B-103", worker: "Rajesh Kumar", category: "Electrician", status: "In Progress", date: "April 14, 2026", price: "₹500" }
    ];

    return (
        <div className="min-h-[100vh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white pb-20 transition-colors font-sans selection:bg-blue-200 dark:selection:bg-blue-900">
            {/* Top Navigation Bar inside dashboard */}
            <div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm sticky top-0 z-40 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <BackButton label="Back to Home" />
                    <div className="flex items-center gap-3 bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 px-3 py-1.5 rounded-lg">
                        <span className="text-xs font-bold text-blue-700 dark:text-blue-400">ID: {customerId}</span>
                        <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 transition-colors group" title="Copy ID">
                            <Copy size={14} className="group-hover:scale-110 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
                {/* Greeting Area */}
                <div className="mb-10">
                    <h1 className="text-4xl md:text-5xl font-black mb-3 tracking-tight">
                        Namaste, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">{userName}</span>!
                    </h1>
                    <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">
                        Welcome back to your dashboard. Here is your latest activity.
                    </p>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1">
                        <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                            <CalendarCheck size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Total Bookings</p>
                            <h3 className="text-3xl font-black">12</h3>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1">
                        <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                            <Clock size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Active Requests</p>
                            <h3 className="text-3xl font-black">2</h3>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] dark:shadow-none flex items-center gap-5 transition-transform hover:-translate-y-1">
                        <div className="w-14 h-14 rounded-full bg-green-50 dark:bg-green-900/40 flex items-center justify-center text-green-600 dark:text-green-400 shrink-0">
                            <IndianRupee size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-1">Spent this Month</p>
                            <h3 className="text-3xl font-black flex items-center"><span className="text-xl mr-1">₹</span>4,500</h3>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Active Bookings Table List */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <Wrench className="text-blue-500" size={20}/>
                                    Recent Bookings
                                </h2>
                                <button className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">View All</button>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                                            <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Worker</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Category</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                            <th className="px-6 py-4 font-semibold text-slate-600 dark:text-slate-300 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                        {activeBookings.map((booking, idx) => (
                                            <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                                <td className="px-6 py-4">
                                                    <p className="font-bold text-sm text-slate-900 dark:text-white">{booking.worker}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{booking.date}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md text-slate-700 dark:text-slate-300">{booking.category}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {booking.status === "Completed" && (
                                                        <span className="flex w-max items-center gap-1.5 text-xs font-bold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2.5 py-1 rounded-full border border-green-200 dark:border-green-800/50">
                                                            <CheckCircle2 size={12}/> Completed
                                                        </span>
                                                    )}
                                                    {booking.status === "Pending" && (
                                                        <span className="flex w-max items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800/50">
                                                            <Clock4 size={12}/> Pending
                                                        </span>
                                                    )}
                                                    {booking.status === "In Progress" && (
                                                        <span className="flex w-max items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-800/50">
                                                            <div className="w-1.5 h-1.5 bg-blue-600 dark:bg-blue-400 rounded-full animate-pulse"></div> In Progress
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors bg-blue-50/50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-transparent hover:border-blue-200 dark:hover:border-slate-700">
                                                        <Eye size={16}/> Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Profile Settings Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden h-full">
                            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-1">
                                <h2 className="text-xl font-bold flex items-center gap-2">
                                    <User className="text-blue-500" size={20}/>
                                    Profile Settings
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Keep your contact details up to date.</p>
                            </div>

                            <form className="p-6 space-y-5">
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        <User size={14} className="text-slate-400"/> Full Name
                                    </label>
                                    <input 
                                        type="text" 
                                        defaultValue={userName} 
                                        className="w-full border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 border outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white transition-all font-medium" 
                                        placeholder="E.g. Rajesh Sharma" 
                                    />
                                </div>
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        <Phone size={14} className="text-slate-400"/> Phone Number
                                    </label>
                                    <input 
                                        type="text" 
                                        className="w-full border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 border outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white transition-all font-medium" 
                                        placeholder="+91 98765 43210" 
                                    />
                                </div>
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        <MapPin size={14} className="text-slate-400"/> Complete Address
                                    </label>
                                    <textarea 
                                        className="w-full border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 border outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50 dark:bg-slate-800 h-28 resize-none text-slate-900 dark:text-white transition-all font-medium" 
                                        placeholder="House No, Street, Landmark, City" 
                                    />
                                </div>
                                
                                <button type="button" className="w-full mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg active:scale-[0.98]">
                                    <Save size={18} />
                                    Save Changes
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

"use client";

import { useState, useEffect } from "react";
import { 
    User, 
    Settings, 
    Zap, 
    Star, 
    IndianRupee, 
    TrendingUp, 
    CheckCircle2, 
    Phone, 
    MessageSquare, 
    ArrowLeft,
    Power,
    Save,
    Bell,
    Globe,
    Home,
    Users,
    Wallet,
    BarChart3,
    Search,
    ChevronDown,
    Sparkles,
    Sun,
    Moon,
    UserCircle,
    Camera,
    ShieldCheck,
    AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function WorkerDashboard() {
    const router = useRouter();
    const [isLive, setIsLive] = useState(true);
    const [rate, setRate] = useState("500");
    const [isSaving, setIsSaving] = useState(false);
    const [theme, setTheme] = useState("dark");
    const [mounted, setMounted] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isVerified, setIsVerified] = useState(false);
    
    // Identity Fields
    const [workerId, setWorkerId] = useState(""); 
    const [workerName, setWorkerName] = useState("");
    const [workerRole, setWorkerRole] = useState("");
    const [workerLocation, setWorkerLocation] = useState("");

    useEffect(() => {
        setMounted(true);
        const storedTheme = localStorage.getItem("lc-theme") || "dark";
        setTheme(storedTheme);
        document.documentElement.classList.toggle("dark", storedTheme === "dark");

        // Fetch correct worker profile based on local storage
        const lcWorker = localStorage.getItem("lc_worker");
        const workerData = lcWorker ? JSON.parse(lcWorker) : null;
        
        if (workerData) {
            setWorkerId(workerData._id || workerData.id || "temp");
            setWorkerName(workerData.name || "New Specialist");
            setWorkerRole(workerData.role || "Unassigned");
            setWorkerLocation(workerData.city || workerData.location?.split(",")[0] || "");
            
            // Use their phone or ID to fetch full DB profile
            fetch(`/api/worker/${workerData._id || workerData.id}`)
                .then(res => res.json())
                .then(json => {
                    if (json.success && json.data) {
                        const self = json.data;
                        setRate((self.price || 500).toString());
                        setIsLive(self.isAvailable !== false);
                        setProfileImage(self.image || null);
                        setIsVerified(self.isVerified || false);
                    }
                }).catch(() => {});
        } else {
            // Strict Persistent Session Enforcer
            router.push("/auth/login");
            return;
        }
    }, [router]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setProfileImage(base64String);
                
                // Immediately save image to backend
                toast.promise(
                    fetch('/api/worker', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: workerId, image: base64String })
                    }).then(res => res.json()),
                    {
                        loading: 'Uploading photo...',
                        success: 'Photo updated successfully!',
                        error: 'Failed to upload photo'
                    }
                );
            };
            reader.readAsDataURL(file);
        }
    };

    const toggleTheme = () => {
        const newTheme = theme === "dark" ? "light" : "dark";
        setTheme(newTheme);
        localStorage.setItem("lc-theme", newTheme);
        document.documentElement.classList.toggle("dark", newTheme === "dark");
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            const response = await fetch('/api/worker', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: workerId,
                    name: workerName,
                    role: workerRole,
                    city: workerLocation,
                    price: Number(rate),
                    isAvailable: isLive
                })
            });

            const result = await response.json();
            if (result.success) {
                // Keep session updated
                const lcWorker = localStorage.getItem("lc_worker");
                if (lcWorker) {
                    const parsed = JSON.parse(lcWorker);
                    parsed.name = workerName;
                    parsed.role = workerRole;
                    parsed.city = workerLocation;
                    localStorage.setItem("lc_worker", JSON.stringify(parsed));
                }

                toast.success("Saved Successfully!", {
                    description: "Your live profile has been updated.",
                    icon: <CheckCircle2 className="text-green-500" />,
                });
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            toast.error("Cloud Save Failed", {
                description: "Ensure your MongoDB URI is correct in .env.local"
            });
        } finally {
            setIsSaving(false);
        }
    };

    const navLinks = [
        { label: "Find Workers", href: "/find-workers" },
        { label: "Categories", href: "/#categories" },
        { label: "How It Works", href: "/#how-it-works" },
    ];

    const notifications = [
        { id: 1, text: "Customer Sumit unlocked your number", sub: "(₹9 paid)", time: "2m ago" },
        { id: 2, text: "Customer Rahul viewed your profile", sub: "Nagpur, MH", time: "15h ago" },
        { id: 3, text: "New Booking Request: Electrical Fix", sub: "Scheduled for Tomorrow", time: "1d ago" },
    ];

    if (!mounted) return null;

    return (
        <div className={`min-h-screen transition-colors duration-500 selection:bg-primary/30 font-sans pb-32 ${theme === "dark" ? "bg-[#020617] text-slate-200" : "bg-slate-50 text-slate-900"}`}>
            
            <nav className={`fixed top-0 left-0 right-0 z-[100] backdrop-blur-xl border-b h-16 px-6 md:px-12 flex items-center justify-between ${theme === "dark" ? "bg-slate-950/50 border-white/5" : "bg-white/70 border-slate-200"}`}>
                <div className="flex items-center gap-12">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-blue-600/20">
                            LC
                        </div>
                        <span className={`font-black text-lg tracking-tighter ${theme === "dark" ? "text-white" : "text-slate-900"}`}>LabourConnect</span>
                    </Link>

                    <div className="hidden lg:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link key={link.label} href={link.href} className={`text-[13px] font-bold transition-colors ${theme === "dark" ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-900"}`}>{link.label}</Link>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={toggleTheme} className={`p-2 rounded-xl border transition-all ${theme === "dark" ? "bg-white/5 border-white/10 text-slate-400 hover:text-white" : "bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900"}`}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
                    <button className="text-slate-400 hover:text-white transition-colors relative"><Bell size={20} /><span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950" /></button>
                    <div className="relative"><button className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${theme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-300"}`}><UserCircle size={20} className="text-slate-400" /><span className="text-xs font-bold">Gol sa</span><ChevronDown size={14} className="text-slate-500" /></button></div>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto pt-24 px-6 md:px-12">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-6">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="text-indigo-500 hover:scale-110 transition-transform"><ArrowLeft size={32} /></Link>
                        <h1 className={`text-3xl md:text-5xl font-black tracking-tighter uppercase italic ${theme === "dark" ? "text-white" : "text-slate-900"}`}>WORKER DASHBOARD</h1>
                    </div>
                    <button onClick={() => router.push("/")} className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-600/30 hover:scale-[1.02] active:scale-95 transition-all text-center">Switch to Customer Mode</button>
                </div>

                <div className="grid lg:grid-cols-2 gap-10">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`backdrop-blur-md rounded-[48px] border p-10 shadow-2xl relative overflow-hidden group ${theme === "dark" ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200"}`}>
                        <div className="relative z-10">
                            <h3 className={`text-lg font-black mb-10 uppercase tracking-widest opacity-60 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>Worker Profile Card</h3>
                            <div className="flex flex-col items-center mb-12 relative group">
                                <div className={`w-36 h-36 rounded-full border-4 flex items-center justify-center mb-6 relative hover:scale-105 transition-all duration-500 overflow-hidden shadow-2xl ${theme === "dark" ? "bg-slate-800/80 border-slate-900" : "bg-slate-100 border-white"}`}>
                                    {profileImage ? (
                                        <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={80} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                                    )}
                                    
                                    <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity z-10">
                                        <Camera size={24} className="text-white mb-2" />
                                        <span className="text-[10px] font-black text-white uppercase tracking-widest text-center px-2">Change Photo</span>
                                        <input type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleImageUpload} />
                                    </label>
                                </div>
                                <div className={`px-4 py-1.5 rounded-full border mb-4 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm ${isVerified ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-amber-50 text-amber-600 border-amber-200"}`}>
                                    {isVerified ? <ShieldCheck size={14} /> : <AlertCircle size={14} />}
                                    {isVerified ? "Profile Verified" : "Verification Pending"}
                                </div>
                                <h2 className={`text-3xl font-black tracking-tighter mb-1 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>{workerName}</h2>
                                <p className="text-sm font-bold text-slate-500 uppercase tracking-[0.2em]">{workerRole}</p>
                            </div>

                            <div className={`rounded-[32px] p-8 border flex items-center justify-between shadow-inner ${theme === "dark" ? "bg-slate-950/30 border-white/5" : "bg-slate-50 border-slate-200"}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`w-3.5 h-3.5 rounded-full transition-all duration-300 ${isLive ? "bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.6)]" : "bg-slate-400"}`} />
                                    <span className={`text-[13px] font-black uppercase tracking-[0.1em] ${theme === "dark" ? "text-slate-300" : "text-slate-600"}`}>Availability: {isLive ? "ONLINE" : "OFFLINE"}</span>
                                </div>
                                <button onClick={() => setIsLive(!isLive)} className={`relative w-16 h-8 rounded-full transition-colors duration-500 ${isLive ? "bg-green-500" : "bg-slate-400"}`}><motion.div animate={{ x: isLive ? 32 : 4 }} className="absolute top-1 left-0 w-6 h-6 bg-white rounded-full shadow-lg" /></button>
                            </div>

                            <div className="mt-12 space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 px-2">Ratings & Analytics</h4>
                                <div className={`rounded-[36px] p-8 border space-y-5 shadow-sm ${theme === "dark" ? "bg-slate-950/20 border-white/5" : "bg-white border-slate-100"}`}>
                                    <div className="flex items-center justify-between pb-4 border-b border-white/5"><div className="flex items-center gap-2"><Star size={16} className="text-yellow-500 fill-yellow-500" /><span className={`font-black ${theme === "dark" ? "text-white" : "text-slate-900"}`}>4.8 Star Rating</span></div><span className="text-xs font-bold text-slate-500">(83 Reviews)</span></div>
                                    <div className="flex items-center justify-between"><span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Earning Points</span><span className={`text-lg font-black ${theme === "dark" ? "text-white" : "text-slate-900"}`}>1,200</span></div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <div className="flex flex-col gap-10">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`backdrop-blur-md rounded-[48px] border p-10 shadow-2xl relative overflow-hidden ${theme === "dark" ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200"}`}>
                            <h3 className={`text-lg font-black mb-10 opacity-60 uppercase tracking-widest ${theme === "dark" ? "text-white" : "text-slate-900"}`}>Labor Price Management</h3>
                            <div className={`rounded-[36px] p-8 border shadow-xl ${theme === "dark" ? "bg-slate-950/40 border-white/5" : "bg-slate-50 border-slate-100"}`}>
                                <div className="flex items-center gap-6 mb-10"><div className={`w-16 h-16 rounded-2xl flex items-center justify-center border shadow-lg ${theme === "dark" ? "bg-white/5 text-slate-300 border-white/10" : "bg-white text-slate-700 border-slate-200"}`}><IndianRupee size={32} /></div><div><h4 className={`text-xl font-black ${theme === "dark" ? "text-white" : "text-slate-900"}`}>Profile Details</h4><p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Update Your Public Info</p></div></div>
                                <div className="space-y-6">
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1 mb-2 block">Full Name</label>
                                        <input type="text" value={workerName} onChange={(e) => setWorkerName(e.target.value)} className={`w-full border rounded-[22px] px-6 py-4 font-black outline-none transition-all shadow-inner ${theme === "dark" ? "bg-[#020617]/50 border-white/10 text-white focus:border-blue-500" : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"}`} />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1 mb-2 block">Profession</label>
                                        <select value={workerRole} onChange={(e) => setWorkerRole(e.target.value)} className={`w-full border rounded-[22px] px-6 py-4 font-black outline-none transition-all shadow-inner appearance-none ${theme === "dark" ? "bg-[#020617]/50 border-white/10 text-white focus:border-blue-500" : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"}`}>
                                            <option value="Unassigned">Unassigned</option>
                                            <option value="Electrician">Electrician</option>
                                            <option value="Plumber">Plumber</option>
                                            <option value="Carpenter">Carpenter</option>
                                            <option value="Painter">Painter</option>
                                            <option value="Mason">Mason</option>
                                            <option value="Cleaner">Cleaner</option>
                                            <option value="Welder">Welder</option>
                                            <option value="AC Technician">AC Technician</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1 mb-2 block">City / Location</label>
                                        <input type="text" value={workerLocation} onChange={(e) => setWorkerLocation(e.target.value)} className={`w-full border rounded-[22px] px-6 py-4 font-black outline-none transition-all shadow-inner ${theme === "dark" ? "bg-[#020617]/50 border-white/10 text-white focus:border-blue-500" : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"}`} />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1 mb-2 block">Hourly or Daily Rate (₹)</label>
                                        <input type="number" value={rate} onChange={(e) => setRate(e.target.value)} className={`w-full border rounded-[22px] px-6 py-4 font-black outline-none transition-all shadow-inner ${theme === "dark" ? "bg-[#020617]/50 border-white/10 text-white focus:border-blue-500" : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"}`} />
                                    </div>
                                    
                                    <button onClick={handleSaveProfile} disabled={isSaving} className="w-full mt-4 bg-gradient-to-r from-blue-700 via-blue-600 to-blue-500 text-white py-5 rounded-[28px] font-black uppercase tracking-[0.25em] text-[11px] shadow-2xl shadow-blue-600/30 hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3">
                                        {isSaving ? <><div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" /><span>Saving...</span></> : "SAVE CHANGES"}
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className={`backdrop-blur-md rounded-[48px] border p-10 shadow-2xl ${theme === "dark" ? "bg-slate-900/40 border-white/5" : "bg-white border-slate-200"}`}>
                            <h3 className={`text-lg font-black mb-10 opacity-60 uppercase tracking-widest ${theme === "dark" ? "text-white" : "text-slate-900"}`}>Notifications & Connects</h3>
                            <div className="space-y-4">
                                {notifications.map((notif) => (
                                    <div key={notif.id} className={`p-6 rounded-[28px] border border-transparent transition-all flex items-center gap-6 group hover:scale-[1.01] ${theme === "dark" ? "hover:bg-white/5 hover:border-white/5" : "hover:bg-slate-50 hover:border-slate-100"}`}><div className={`w-14 h-14 rounded-full flex flex-shrink-0 items-center justify-center transition-all ${theme === "dark" ? "bg-white/5 text-slate-500 group-hover:text-primary" : "bg-slate-100 text-slate-400 group-hover:text-primary"}`}><User size={24} /></div><div className="flex-1 min-w-0"><p className={`text-[15px] font-black tracking-tight truncate ${theme === "dark" ? "text-slate-200" : "text-slate-800"}`}>{notif.text}</p><p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">{notif.sub}</p></div><span className="text-[10px] font-black text-slate-600 uppercase whitespace-nowrap">{notif.time}</span></div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className={`fixed bottom-0 left-0 right-0 z-[100] backdrop-blur-3xl border-t h-24 px-6 flex items-center justify-center transition-colors ${theme === "dark" ? "bg-slate-950/90 border-white/5" : "bg-white/90 border-slate-200"}`}>
                <div className="max-w-xl w-full flex items-center justify-around relative">
                    <NavBtn icon={Home} label="Home" theme={theme} active />
                    <NavBtn icon={Users} label="Connects" theme={theme} />
                    <div className="relative group"><NavBtn icon={Wallet} label="Payments" theme={theme} /><div className="absolute -top-12 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase rounded-full shadow-2xl shadow-blue-600/40 whitespace-nowrap opacity-90 transition-transform group-hover:scale-110">(₹3,500 Earned)</div></div>
                    <NavBtn icon={BarChart3} label="Stats" theme={theme} />
                    <NavBtn icon={Settings} label="Settings" theme={theme} />
                </div>
            </div>
            
            <style jsx global>{`input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button {-webkit-appearance: none; margin: 0;}`}</style>
        </div>
    );
}

function NavBtn({ icon: Icon, label, theme, active = false }: { icon: any; label: string; theme: string; active?: boolean }) {
    const isActive = active;
    return (
        <button className={`flex flex-col items-center gap-1.5 transition-all outline-none ${isActive ? "scale-110" : "hover:scale-105"}`}>
            <Icon size={26} strokeWidth={isActive ? 3 : 2} className={isActive ? "text-primary" : (theme === "dark" ? "text-slate-600" : "text-slate-400")} />
            <span className={`text-[9px] font-black uppercase tracking-[0.1em] ${isActive ? (theme === "dark" ? "text-white" : "text-slate-900") : "text-slate-500"}`}>{label}</span>
            {isActive && <motion.div layoutId="navline" className="w-1 h-1 bg-primary rounded-full mt-1" />}
        </button>
    );
}

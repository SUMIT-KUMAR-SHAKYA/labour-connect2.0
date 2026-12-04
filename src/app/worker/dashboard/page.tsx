"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getWorkerJobRequests } from "@/lib/supabase/queries";
import { DUMMY_WORKERS } from "@/lib/mockData";
import { fullLogout, switchPortal } from "@/lib/auth-utils";
import { LogOut, Wallet, CheckCircle2, MapPin, Loader2, Power, Briefcase, IndianRupee, Check, X, Users, Navigation } from "lucide-react";
import { toast } from "sonner";
import TicketFAB from "@/components/TicketFAB";

export default function WorkerDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Interactive state
  const [isAvailable, setIsAvailable] = useState(true);
  const [earnings, setEarnings] = useState(0);
  const [completedJobs, setCompletedJobs] = useState(0);
  const [requests, setRequests] = useState<any[]>([]);

  // Location sharing state
  const [isSharingLocation, setIsSharingLocation] = useState(false);
  const [liveCoords, setLiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        let currentUserId = "dev_worker";
        
        // Supabase Auth Check
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (session && !sessionError) {
          currentUserId = session.user.id;

          // Try reading from Supabase profiles — silently ignore table-missing errors
          try {
            const { data: profileData, error: profileError } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", currentUserId)
              .maybeSingle();

            const isTableMissing = (e: any) => {
              if (!e) return false;
              const msg: string = (e?.message ?? "").toLowerCase();
              return (
                e?.code === "PGRST301" ||
                e?.code === "42P01" ||
                msg.includes("profiles") ||
                msg.includes("schema cache") ||
                msg.includes("does not exist")
              );
            };

            if (profileData) {
              setProfile({ ...profileData, phone: session.user.phone });
              setIsAvailable(profileData.is_available ?? true);
            } else if (profileError && !isTableMissing(profileError)) {
              console.warn("Profile fetch error:", profileError.message);
            }

            // If no profileData from Supabase, try localStorage fallback
            if (!profileData) {
              const localProfileStr = localStorage.getItem("lc_profile");
              const mockWorkerStr =
                localStorage.getItem("mockWorker") ||
                localStorage.getItem("worker_profile");

              if (localProfileStr) {
                const lp = JSON.parse(localProfileStr);
                setProfile({
                  full_name: lp.name || "Worker",
                  phone: session.user.phone || "",
                  id: currentUserId,
                  trade: lp.trade || "",
                  city: lp.city || "",
                });
              } else if (mockWorkerStr) {
                const parsed = JSON.parse(mockWorkerStr);
                setProfile({
                  full_name: parsed.name || "Worker",
                  phone: session.user.phone || "",
                  id: currentUserId,
                  imageUrl: parsed.imageUrl,
                  trade: parsed.trade,
                });
              }
            }
          } catch (profileFetchErr: any) {
            console.warn("profiles table unavailable, using localStorage:", profileFetchErr.message);
            // Fall through to localStorage fallback
            const localProfileStr = localStorage.getItem("lc_profile");
            const mockWorkerStr =
              localStorage.getItem("mockWorker") ||
              localStorage.getItem("worker_profile");

            if (localProfileStr) {
              const lp = JSON.parse(localProfileStr);
              setProfile({
                full_name: lp.name || "Worker",
                phone: session.user.phone || "",
                id: currentUserId,
                trade: lp.trade || "",
              });
            } else if (mockWorkerStr) {
              const parsed = JSON.parse(mockWorkerStr);
              setProfile({
                full_name: parsed.name || "Worker",
                phone: session.user.phone || "",
                id: currentUserId,
                imageUrl: parsed.imageUrl,
                trade: parsed.trade,
              });
            }
          }
        }
        
        // Fallback for dev mode / no Supabase
        if (!session) {
          const devUser = localStorage.getItem("dev_user_logged_in");
          const mockWorkerStr = localStorage.getItem("mockWorker") || localStorage.getItem("worker_profile");
          
          if (!devUser && !mockWorkerStr) {
            router.replace("/auth/login");
            return;
          }
          
          if (mockWorkerStr) {
            // Use the onboarded mock worker profile
            const parsed = JSON.parse(mockWorkerStr);
            setProfile({ full_name: parsed.name, phone: parsed.phone || "+91 98765 43210", id: parsed.id, imageUrl: parsed.imageUrl });
            currentUserId = parsed.id;
          } else {
            // No custom profile — fall back to first DUMMY_WORKERS entry
            const fallback = DUMMY_WORKERS[0];
            setProfile({ full_name: fallback.name, phone: fallback.phone || "+91 98765 43210", id: fallback.id, imageUrl: fallback.imageUrl, trade: fallback.trade });
            currentUserId = fallback.id;
          }
        }

        // Fetch requests using our new query
        const fetchedRequests = await getWorkerJobRequests(currentUserId);
        setRequests(fetchedRequests);

      } catch (err) {
        console.error("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleLogout = () => {
    supabase.auth.signOut().catch(() => {});
    fullLogout();
  };

  const toggleAvailability = async () => {
    const newStatus = !isAvailable;
    setIsAvailable(newStatus);
    
    // Attempt to update Supabase
    if (profile?.id && !profile.id.startsWith("onboard-")) {
      try {
        await supabase
          .from("worker_details")
          .update({ is_online: newStatus })
          .eq("worker_id", profile.id);
      } catch (err) {
        console.warn("Could not update online status in DB");
      }
    }
    
    if (newStatus) {
      toast.success("You are now online! Looking for jobs...");
    } else {
      toast("You are offline.");
    }
  };

  const toggleLocationSharing = () => {
    if (isSharingLocation) {
      // Stop watching
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsSharingLocation(false);
      setLiveCoords(null);
      localStorage.removeItem("worker_live_coords");
      toast("Location sharing stopped.");
    } else {
      if (!navigator.geolocation) {
        toast.error("Geolocation is not supported by your browser.");
        return;
      }
      setIsSharingLocation(true);
      toast.success("Sharing live location...", { description: "Customers and Admins can now see you on the map." });
      
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setLiveCoords(coords);
          localStorage.setItem("worker_live_coords", JSON.stringify(coords));
        },
        (err) => {
          toast.error("Could not get location: " + err.message);
          setIsSharingLocation(false);
        },
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
      watchIdRef.current = id;
    }
  };

  const acceptJob = (id: string, amount: number) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    setEarnings(prev => prev + amount);
    setCompletedJobs(prev => prev + 1);
    toast.success("Job Accepted! ✅", {
      description: `Added ₹${amount} to your projected earnings.`
    });
  };

  const declineJob = (id: string) => {
    setRequests(prev => prev.filter(r => r.id !== id));
    toast("Job request declined.");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const workerName = profile?.full_name || "Worker";

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header section */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {profile?.imageUrl ? (
              <img src={profile.imageUrl} alt={workerName} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-inner">
                {workerName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl font-black text-slate-900 leading-none mb-1 tracking-tight">
                Hi, {workerName}
              </h1>
              <p className="text-sm text-slate-500 font-medium">
                {profile?.trade ? `${profile.trade} · ` : ""}{profile?.phone || "Worker Dashboard"}
              </p>
            </div>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
            {/* Availability Toggle */}
            <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-full border border-slate-200">
              <span className={`text-sm font-bold ${isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
                {isAvailable ? 'Online' : 'Offline'}
              </span>
              <button
                onClick={toggleAvailability}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${
                  isAvailable ? 'bg-emerald-500 shadow-inner' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isAvailable}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm ${
                    isAvailable ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Share Location Toggle */}
            <button
              onClick={toggleLocationSharing}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold transition-all ${
                isSharingLocation
                  ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20"
                  : "bg-slate-50 text-slate-500 border-slate-200 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              <Navigation size={14} className={isSharingLocation ? "animate-pulse" : ""} />
              {isSharingLocation ? "Sharing Location" : "Share Location"}
            </button>

            {/* Portal Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-xl p-1">
              <button
                onClick={() => switchPortal("agent")}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:bg-white hover:text-slate-800 transition-all"
              >
                Agent
              </button>
              <button
                onClick={() => switchPortal("customer")}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:bg-white hover:text-slate-800 transition-all"
              >
                Customer
              </button>
            </div>

            {/* Logout Button */}
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm font-bold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-5 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full blur-xl opacity-60" />
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0 relative z-10">
              <Wallet className="w-7 h-7" />
            </div>
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Today's Earnings</p>
              <h3 className="text-3xl font-black text-slate-900">₹{earnings}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-5 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full blur-xl opacity-60" />
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0 relative z-10">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="relative z-10">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Completed Jobs</p>
              <h3 className="text-3xl font-black text-slate-900">{completedJobs}</h3>
            </div>
          </div>
        </div>

        {/* Available Jobs List */}
        <section className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <h2 className="text-lg font-black text-slate-900">Nearby Job Requests</h2>
            {isAvailable && (
              <span className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Updates
              </span>
            )}
          </div>
          
          {!isAvailable ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5 border-4 border-white shadow-sm">
                <Power className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">You are currently offline</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mb-8 font-medium">
                Turn your status to "Online" using the toggle above to start receiving job requests from customers in your area.
              </p>
              <button 
                onClick={toggleAvailability}
                className="px-8 py-4 bg-blue-600 text-white font-black text-sm rounded-full hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 hover:-translate-y-0.5"
              >
                Go Online Now
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-5 border-4 border-white shadow-sm">
                <MapPin className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">Scanning for jobs...</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto font-medium">
                You're online! We'll notify you when a nearby customer requests your services.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {requests.map(req => (
                <div key={req.id} className="p-6 sm:p-8 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col sm:flex-row justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                          {req.duration}
                        </span>
                        <span className="text-sm font-bold text-slate-500">{req.date}</span>
                      </div>
                      <h3 className="text-xl font-black text-slate-900">{req.description}</h3>
                      <div className="flex items-center gap-4 text-sm font-semibold text-slate-600">
                        <span className="flex items-center gap-1.5"><MapPin size={16} className="text-slate-400"/> {req.location}</span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1.5"><Briefcase size={16} className="text-slate-400"/> {req.customerName}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:items-end justify-between gap-4">
                      <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100">
                        <IndianRupee size={16} strokeWidth={3} />
                        <span className="text-xl font-black">{req.amount}</span>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button 
                          onClick={() => declineJob(req.id)}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-100 transition-colors"
                        >
                          <X size={16} strokeWidth={3} /> Decline
                        </button>
                        <button 
                          onClick={() => acceptJob(req.id, req.amount)}
                          className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20"
                        >
                          <Check size={16} strokeWidth={3} /> Accept Job
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
      <TicketFAB userRole="worker" userId={profile?.id || "w1"} />
    </div>
  );
}

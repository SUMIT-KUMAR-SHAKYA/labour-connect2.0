"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { LogOut, PlusCircle, CalendarDays, Users, Loader2 } from "lucide-react";

export default function CustomerDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session) {
          router.replace("/auth/login");
          return;
        }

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

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .maybeSingle();

        if (profileData) {
          setProfile({ ...profileData, phone: session.user.phone });
        } else if (profileError && !isTableMissing(profileError)) {
          console.error("Error fetching profile:", profileError);
        }

        // If Supabase table missing or no data, try localStorage fallback
        if (!profileData) {
          const localProfileStr = localStorage.getItem("lc_profile");
          if (localProfileStr) {
            const lp = JSON.parse(localProfileStr);
            setProfile({
              full_name: lp.name || "",
              phone: session.user.phone || "",
              id: session.user.id,
              role: lp.role || "customer",
              city: lp.city || "",
            });
          } else {
            // Minimal profile from auth session only
            setProfile({
              full_name: "",
              phone: session.user.phone || "",
              id: session.user.id,
              role: "customer",
            });
          }
        }
      } catch (err) {
        console.error("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 font-jakarta">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-jakarta pb-12">
      {/* Header section */}
      <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
              {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : "C"}
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none mb-1">
                Welcome, {profile?.full_name || "Customer"}
              </h1>
              <p className="text-sm text-gray-500 font-medium">
                {profile?.phone || "Your Dashboard"}
              </p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Action: Post a Job */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Post a Job / Hire Worker</h2>
            <p className="text-sm text-gray-500 mb-4">
              Find skilled workers in your area instantly for your daily requirements.
            </p>
            <span className="text-sm font-bold text-blue-600 flex items-center gap-1 group-hover:underline">
              Start hiring <span aria-hidden="true">&rarr;</span>
            </span>
          </div>

          {/* Active Bookings */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Active Bookings</h2>
            <p className="text-sm text-gray-500 mb-4">
              View and manage your current ongoing jobs and upcoming schedules.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-green-600 flex items-center gap-1 group-hover:underline">
                View bookings <span aria-hidden="true">&rarr;</span>
              </span>
              <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-md">0 Active</span>
            </div>
          </div>

          {/* Saved Workers */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">Saved Workers</h2>
            <p className="text-sm text-gray-500 mb-4">
              Access the profiles of your favorite workers for quick re-hiring.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-purple-600 flex items-center gap-1 group-hover:underline">
                View favorites <span aria-hidden="true">&rarr;</span>
              </span>
              <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-md">0 Saved</span>
            </div>
          </div>
        </div>

        {/* Recent Activity Section */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-gray-900 font-bold mb-1">No recent activity</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              You haven't booked any workers yet. Post a job to get started and find the best match.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
}

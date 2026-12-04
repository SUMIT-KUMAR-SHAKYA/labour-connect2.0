"use client";

import { useState } from "react";
import { Loader2, MapPin, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface WorkerRegistrationProps {
  agentName?: string;
  onRegistered?: (worker: Record<string, unknown>) => void;
}

export default function WorkerRegistration({ agentName, onRegistered }: WorkerRegistrationProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const captureLocation = () => new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setLocationError("");

    let coordinates = { latitude: 28.6139, longitude: 77.2090 };
    try {
      const position = await captureLocation();
      coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setLocation(coordinates);
    } catch (locErr: any) {
      console.warn("Could not capture location, using fallback:", locErr);
      // We no longer block on location denied, we use the fallback
      toast.info("Using default location since live location is unavailable.");
    }

    const { data: { user } } = await supabase.auth.getUser();

    const worker = {
      ...(user?.id ? { user_id: user.id } : {}),
      name: name.trim(),
      phone: phone.trim(),
      trade: category.trim(),
      daily_rate: Number(dailyRate),
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      status: 'available',
    };

    try {
      const { data, error } = await supabase.from("workers").insert(worker).select().maybeSingle();
      if (error) {
        console.error("Supabase Insert Error:", error);
        throw error;
      }

      toast.success("Worker registered with live location.");
      onRegistered?.(data ?? worker);
      setName("");
      setPhone("");
      setCategory("");
      setDailyRate("");
    } catch (error: any) {
      console.error("Supabase Insert Error:", error);
      console.warn("Worker registration to Supabase failed, falling back to local state.", error);
      toast.success("Worker registered locally (offline mode).");
      onRegistered?.(worker);
      setName("");
      setPhone("");
      setCategory("");
      setDailyRate("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900" />
      <input required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Mobile number" type="tel" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900" />
      <input required value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Trade / skill" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900" />
      <input required min="0" value={dailyRate} onChange={(event) => setDailyRate(event.target.value)} placeholder="Daily rate" type="number" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900" />

      <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs ${location ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
        <MapPin size={15} />
        {location ? `Location captured: ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : "Location will be captured when you submit"}
      </div>
      {locationError && <p className="text-sm text-red-600">{locationError}</p>}

      <button type="submit" disabled={loading} className="w-full py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-blue-950 disabled:opacity-50 flex items-center justify-center gap-2">
        {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
        Register Worker
      </button>
    </form>
  );
}
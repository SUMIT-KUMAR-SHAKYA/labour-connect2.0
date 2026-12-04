"use client";

import { useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Wrench,
  User,
  Briefcase,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  HardHat,
  Zap,
  Droplets,
  Paintbrush,
  Camera,
  CreditCard,
  Upload,
  ImagePlus,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Suspense } from "react";

type Role = "customer" | "worker" | "agent";
type Trade = "plumber" | "electrician" | "carpenter" | "painter" | "mason" | "helper" | "";

function OnboardingForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  // Worker specifics
  const [trade, setTrade] = useState<Trade>("");
  const [dailyRate, setDailyRate] = useState<string>("");
  const [workerName, setWorkerName] = useState("");
  const [workerCity, setWorkerCity] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Identity specifics
  const [aadhaar, setAadhaar] = useState("");
  // Real file upload state
  const [idFrontBase64, setIdFrontBase64] = useState<string | null>(null);
  const [idBackBase64, setIdBackBase64] = useState<string | null>(null);
  const idFrontRef = useRef<HTMLInputElement>(null);
  const idBackRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleIdImageChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    side: "front" | "back"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Only accept image types
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setError("Only JPG, JPEG, or PNG image files are accepted.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      if (side === "front") setIdFrontBase64(reader.result as string);
      else setIdBackBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    if (step === 1) {
      if (selectedRole === "worker") setStep(2);
      else setStep(3); // Skip trade selection for customers/agents
    } else if (step === 2) {
      if (!trade || !dailyRate) {
        setError("Please select a trade and enter a daily rate.");
        return;
      }
      setError(null);
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step === 3) {
      if (selectedRole === "worker") setStep(2);
      else setStep(1);
    } else if (step === 2) {
      setStep(1);
    }
  };

  // Worker KYC submit guard: both images required
  const isWorkerKycReady =
    selectedRole === "worker" ? !!idFrontBase64 && !!idBackBase64 : true;

  const handleSubmit = async () => {
    if (!selectedRole || loading) return;

    // For workers: require both ID images
    if (selectedRole === "worker" && (!idFrontBase64 || !idBackBase64)) {
      setError("Please upload both the front and back of your ID.");
      return;
    }

    setLoading(true);
    setError(null);

    // ── DEV BYPASS CHECK ──
    const isDev = document.cookie.includes("sb-dev-bypass=dev-test-token");
    if (isDev) {
      console.log("Dev bypass active. Skipping Supabase DB upsert.");
      document.cookie = `lc_user_role=${selectedRole}; path=/; max-age=86400; SameSite=Lax`;

      // Save mock worker profile to localStorage so it appears in Find Workers
      if (selectedRole === "worker") {
        const mockId = `onboard-${Date.now()}`;
        const mockWorker = {
          id: mockId,
          name: workerName || "New Worker",
          trade: trade.charAt(0).toUpperCase() + trade.slice(1),
          location: workerCity || "India",
          rating: 4.5,
          rate: parseInt(dailyRate) || 500,
          imageUrl: photoPreview || "",
          experience: "New",
          availability: "Available Now",
        };
        localStorage.setItem("mockWorker", JSON.stringify(mockWorker));

        // Save KYC images to localStorage
        const workerProfile = JSON.parse(
          localStorage.getItem("worker_profile") || "{}"
        );
        workerProfile.idFrontImg = idFrontBase64;
        workerProfile.idBackImg = idBackBase64;
        workerProfile.name = workerName || "New Worker";
        workerProfile.trade = trade.charAt(0).toUpperCase() + trade.slice(1);
        workerProfile.phone = "Dev Test";
        localStorage.setItem("worker_profile", JSON.stringify(workerProfile));
      }

      const destination =
        nextParam ||
        (selectedRole === "worker"
          ? "/worker/dashboard"
          : selectedRole === "agent"
          ? "/agent/dashboard"
          : "/customer/dashboard");

      // Artificial delay for UX
      setTimeout(() => {
        window.location.href = destination;
      }, 800);
      return;
    }

    // ── Helper: detect missing-table errors ──────────────────────────────────
    const isTableMissing = (err: any): boolean => {
      if (!err) return false;
      const code = err?.code ?? "";
      const msg: string = (err?.message ?? "").toLowerCase();
      return (
        code === "PGRST301" ||
        code === "42P01" ||
        msg.includes("profiles") ||
        msg.includes("schema cache") ||
        msg.includes("does not exist")
      );
    };

    // ── Helper: save profile locally and continue ────────────────────────────
    const saveLocalFallback = (userId: string) => {
      const localProfile = {
        id: userId,
        role: selectedRole,
        name: workerName || "",
        trade: trade || "",
        city: workerCity || "",
        daily_rate: parseInt(dailyRate) || 0,
        kyc_done: selectedRole === "worker" ? !!(idFrontBase64 && idBackBase64) : true,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem("lc_profile", JSON.stringify(localProfile));
      document.cookie = `lc_user_role=${selectedRole}; path=/; max-age=86400; SameSite=Lax`;

      if (selectedRole === "worker") {
        const mockWorker = {
          id: userId,
          name: workerName || "Worker",
          trade: trade.charAt(0).toUpperCase() + trade.slice(1),
          location: workerCity || "India",
          rating: 4.5,
          rate: parseInt(dailyRate) || 500,
          imageUrl: photoPreview || "",
          experience: "New",
          availability: "Available Now",
        };
        localStorage.setItem("mockWorker", JSON.stringify(mockWorker));

        const workerProfile = JSON.parse(
          localStorage.getItem("worker_profile") || "{}"
        );
        workerProfile.idFrontImg = idFrontBase64;
        workerProfile.idBackImg = idBackBase64;
        workerProfile.name = workerName || "Worker";
        workerProfile.trade = trade.charAt(0).toUpperCase() + trade.slice(1);
        workerProfile.aadhaar = aadhaar;
        localStorage.setItem("worker_profile", JSON.stringify(workerProfile));
      }
    };

    // ── REAL SUPABASE FLOW ──
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.id) {
        throw new Error("Session expired. Please log in again.");
      }

      const userId = user.id;
      const phone = user.phone ?? "";

      // 1. Check if role is ALREADY set (graceful skip if table missing)
      let existingRole: string | null = null;
      try {
        const { data: existingProfile, error: selectError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .maybeSingle();

        if (selectError && !isTableMissing(selectError)) {
          throw selectError; // real unexpected error — surface it
        }
        existingRole = existingProfile?.role ?? null;
      } catch (selectErr: any) {
        if (!isTableMissing(selectErr)) throw selectErr;
        // Table missing — continue, will fallback below
      }

      if (existingRole) {
        const destination =
          nextParam ||
          (existingRole === "worker"
            ? "/worker/dashboard"
            : existingRole === "agent"
            ? "/agent/dashboard"
            : "/customer/dashboard");
        router.replace(destination);
        return;
      }

      // 2. Upsert profile row (graceful skip if table missing)
      let profileSavedToSupabase = false;
      try {
        const { error: upsertError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: userId,
              phone_number: phone,
              role: selectedRole,
              created_at: new Date().toISOString(),
            },
            { onConflict: "id", ignoreDuplicates: false }
          );

        if (upsertError) {
          if (isTableMissing(upsertError)) {
            // Table doesn't exist yet — save locally and proceed silently
            console.warn("profiles table missing — saving locally:", upsertError.message);
            saveLocalFallback(userId);
          } else {
            throw new Error(upsertError.message);
          }
        } else {
          profileSavedToSupabase = true;
        }
      } catch (upsertErr: any) {
        if (isTableMissing(upsertErr)) {
          console.warn("profiles table missing — saving locally:", upsertErr.message);
          saveLocalFallback(userId);
        } else {
          throw upsertErr;
        }
      }

      // 3. Seed worker row if needed
      if (selectedRole === "worker") {
        try {
          // Capture location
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

          let lat = 28.6139;
          let lng = 77.2090;
          try {
            const position = await captureLocation();
            lat = position.coords.latitude;
            lng = position.coords.longitude;
          } catch (locErr) {
            console.warn("Could not capture location, using fallback:", locErr);
          }

          const { error: workerError } = await supabase
            .from("workers")
            .insert({
              ...(user?.id ? { user_id: user.id } : {}),
              name: workerName || "Worker",
              phone: phone,
              trade: trade || "Unspecified",
              daily_rate: parseInt(dailyRate) || 0,
              latitude: lat,
              longitude: lng,
              status: 'available',
            });

          if (workerError) {
            console.error("Supabase Insert Error:", workerError);
            throw workerError;
          }
        } catch (workerErr: any) {
          console.error("Supabase Insert Error:", workerErr);
          console.warn("Worker insert exception (falling back to localStorage):", workerErr.message);
          // Only fallback to localStorage if Supabase throws an error
          const mockWorker = {
            id: userId,
            name: workerName || "Worker",
            trade: trade.charAt(0).toUpperCase() + trade.slice(1),
            location: workerCity || "India",
            rating: 4.5,
            rate: parseInt(dailyRate) || 500,
            imageUrl: photoPreview || "",
            experience: "New",
            availability: "Available Now",
          };
          localStorage.setItem("mockWorker", JSON.stringify(mockWorker));
        }

        // Always save KYC images to localStorage
        const workerProfile = JSON.parse(
          localStorage.getItem("worker_profile") || "{}"
        );
        workerProfile.idFrontImg = idFrontBase64;
        workerProfile.idBackImg = idBackBase64;
        workerProfile.aadhaar = aadhaar;
        if (!profileSavedToSupabase) {
          workerProfile.name = workerName || "Worker";
          workerProfile.trade = trade.charAt(0).toUpperCase() + trade.slice(1);
        }
        localStorage.setItem("worker_profile", JSON.stringify(workerProfile));
      }

      // 4. Route to dashboard
      const destination =
        nextParam ||
        (selectedRole === "worker"
          ? "/worker/dashboard"
          : selectedRole === "agent"
          ? "/agent/dashboard"
          : "/customer/dashboard");

      router.replace(destination);
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  // ── Dropzone component for ID images ──
  function IdDropzone({
    label,
    base64,
    inputRef,
    side,
  }: {
    label: string;
    base64: string | null;
    inputRef: React.RefObject<HTMLInputElement>;
    side: "front" | "back";
  }) {
    return (
      <div className="flex-1">
        <p className="text-xs font-bold text-slate-600 mb-2 uppercase tracking-wide">
          {label}
        </p>
        <div
          onClick={() => inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl overflow-hidden cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] group
            ${base64
              ? "border-emerald-400 bg-emerald-50"
              : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50"
            }`}
        >
          {base64 ? (
            <>
              <img
                src={base64}
                alt={label}
                className="w-full h-36 object-cover"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-1">
                <Upload size={20} className="text-white" />
                <span className="text-white text-xs font-semibold">Change</span>
              </div>
              {/* Green check badge */}
              <div className="absolute top-2 right-2 bg-emerald-500 rounded-full p-0.5">
                <CheckCircle2 size={14} className="text-white" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 py-6 px-3 text-center">
              <ImagePlus size={28} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
              <p className="text-slate-500 text-xs font-medium group-hover:text-blue-600 transition-colors">
                Tap to upload
              </p>
              <p className="text-slate-400 text-[10px]">JPG, PNG, JPEG</p>
            </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          className="hidden"
          onChange={(e) => handleIdImageChange(e, side)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <Link href="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm transition-transform group-hover:scale-105">
          LC
        </div>
        <span className="font-extrabold text-2xl tracking-tight text-slate-900">
          Labour<span className="text-blue-600">Connect</span>
        </span>
      </Link>

      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-[32px] p-8 sm:p-12 shadow-sm relative overflow-hidden">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-100">
          <div
            className="h-full bg-blue-600 transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2.5 bg-red-50 border border-red-100 rounded-2xl px-4 py-3 text-red-600 text-sm font-medium">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* ── STEP 1: ROLE SELECTION ── */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-10">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-5">
                <ShieldCheck size={26} className="text-blue-600" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Select your role</h1>
              <p className="text-slate-500 text-sm mt-2">How do you plan to use LabourConnect?</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {[
                { id: "customer", icon: User, label: "Customer", desc: "Hire workers", color: "blue" },
                { id: "worker", icon: Wrench, label: "Worker", desc: "Find daily jobs", color: "emerald" },
                { id: "agent", icon: Briefcase, label: "Agent", desc: "Manage teams", color: "indigo" },
              ].map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                const colorMap: Record<string, { border: string; bg: string; text: string }> = {
                  blue: {
                    border: "border-blue-500 shadow-[0_0_0_4px_rgba(59,130,246,0.08)]",
                    bg: "bg-blue-100",
                    text: "text-blue-600",
                  },
                  emerald: {
                    border: "border-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]",
                    bg: "bg-emerald-100",
                    text: "text-emerald-600",
                  },
                  indigo: {
                    border: "border-indigo-500 shadow-[0_0_0_4px_rgba(99,102,241,0.08)]",
                    bg: "bg-indigo-100",
                    text: "text-indigo-600",
                  },
                };
                return (
                  <button
                    key={role.id}
                    onClick={() => setSelectedRole(role.id as Role)}
                    className={`flex flex-col items-center gap-3 p-6 rounded-[24px] border-2 text-center transition-all duration-200 
                      ${isSelected ? colorMap[role.color].border + " bg-slate-50" : "border-slate-200 bg-white hover:border-slate-300"}`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                        isSelected ? colorMap[role.color].bg + " " + colorMap[role.color].text : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Icon size={26} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{role.label}</p>
                      <p className="text-slate-500 text-xs mt-1">{role.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              disabled={!selectedRole}
              onClick={handleNext}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-slate-900 text-white font-bold hover:bg-blue-950 disabled:opacity-40 transition-all shadow-sm"
            >
              Continue <ArrowRight size={18} />
            </button>
          </div>
        )}

        {/* ── STEP 2: TRADE, RATE & PHOTO (WORKERS ONLY) ── */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-10">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-5">
                <Wrench size={26} className="text-emerald-600" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Your Profile</h1>
              <p className="text-slate-500 text-sm mt-2">Tell us about your skills and add a photo.</p>
            </div>

            <div className="space-y-6 mb-8">
              {/* Profile Photo Upload */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">Profile Photo</label>
                <div className="flex items-center gap-5">
                  {/* Circle avatar preview */}
                  <div
                    onClick={() => photoInputRef.current?.click()}
                    className="relative w-20 h-20 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50 flex items-center justify-center cursor-pointer transition-all overflow-hidden group shrink-0"
                  >
                    {photoPreview ? (
                      <img src={photoPreview} alt="Profile Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-blue-500 transition-colors">
                        <Camera size={22} />
                        <span className="text-[9px] font-bold uppercase tracking-wider">Upload</span>
                      </div>
                    )}
                    {photoPreview && (
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Upload size={18} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {photoPreview ? "Photo added ✓" : "Add a profile photo"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">JPG, PNG up to 5MB. Helps you get hired faster.</p>
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      {photoPreview ? "Change Photo" : "Choose Photo"}
                    </button>
                  </div>
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                <input
                  type="text"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-blue-400 transition-colors"
                />
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">City / Location</label>
                <input
                  type="text"
                  value={workerCity}
                  onChange={(e) => setWorkerCity(e.target.value)}
                  placeholder="e.g. New Delhi, 110001"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-blue-400 transition-colors"
                />
              </div>

              {/* Trade */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">Primary Trade</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { id: "plumber", icon: Droplets, label: "Plumber" },
                    { id: "electrician", icon: Zap, label: "Electrician" },
                    { id: "carpenter", icon: Wrench, label: "Carpenter" },
                    { id: "painter", icon: Paintbrush, label: "Painter" },
                    { id: "mason", icon: HardHat, label: "Mason" },
                    { id: "helper", icon: User, label: "Helper" },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setTrade(t.id as Trade)}
                        className={`flex items-center gap-2 p-3 rounded-xl border ${
                          trade === t.id
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 hover:border-slate-300 text-slate-600"
                        }`}
                      >
                        <Icon size={16} />
                        <span className="text-sm font-semibold">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Daily Rate */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Expected Daily Rate (₹)</label>
                <input
                  type="number"
                  value={dailyRate}
                  onChange={(e) => setDailyRate(e.target.value)}
                  placeholder="e.g. 600"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleBack} className="w-1/3 py-4 rounded-full border border-slate-200 text-slate-700 font-bold hover:bg-slate-50">
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={!trade || !dailyRate}
                className="w-2/3 flex items-center justify-center gap-2 py-4 rounded-full bg-slate-900 text-white font-bold hover:bg-blue-950 disabled:opacity-40"
              >
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: IDENTITY VERIFICATION ── */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto mb-5">
                <CreditCard size={26} className="text-blue-600" />
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {selectedRole === "worker" ? "KYC Verification" : "Almost Done!"}
              </h1>
              <p className="text-slate-500 text-sm mt-2">
                {selectedRole === "worker"
                  ? "Upload both sides of your government-issued ID."
                  : "Your account is ready to be created."}
              </p>
            </div>

            {/* ── WORKER KYC: Real file uploads ── */}
            {selectedRole === "worker" ? (
              <div className="space-y-6 mb-8">
                {/* Aadhaar number */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Aadhaar Number</label>
                  <input
                    type="text"
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))}
                    placeholder="12-digit Aadhaar Number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:border-slate-400 font-mono tracking-widest"
                  />
                </div>

                {/* ID Front & Back Dropzones */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-3">
                    Photo ID Upload{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-4">
                    <IdDropzone
                      label="Front Side"
                      base64={idFrontBase64}
                      inputRef={idFrontRef}
                      side="front"
                    />
                    <IdDropzone
                      label="Back Side"
                      base64={idBackBase64}
                      inputRef={idBackRef}
                      side="back"
                    />
                  </div>
                  {/* Progress hint */}
                  <p className="text-xs text-slate-400 mt-3 text-center">
                    {idFrontBase64 && idBackBase64
                      ? "✅ Both sides uploaded. Ready to submit!"
                      : idFrontBase64
                      ? "Front uploaded. Please upload the back side."
                      : idBackBase64
                      ? "Back uploaded. Please upload the front side."
                      : "Upload both sides of your Aadhaar / Voter ID / Driving Licence"}
                  </p>
                </div>
              </div>
            ) : (
              /* ── CUSTOMER / AGENT: Simplified confirm screen ── */
              <div className="mb-8">
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
                  <CheckCircle2 size={36} className="text-emerald-500 mx-auto mb-3" />
                  <p className="font-bold text-emerald-800 text-base">Your profile is ready!</p>
                  <p className="text-emerald-700 text-sm mt-1">
                    Click below to complete your setup and access your dashboard.
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleBack}
                className="w-1/3 py-4 rounded-full border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-40"
                disabled={loading}
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isWorkerKycReady || loading}
                className="w-2/3 flex items-center justify-center gap-2 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-40 shadow-sm"
              >
                {loading ? "Verifying..." : "Complete Setup"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
        </div>
      }
    >
      <OnboardingForm />
    </Suspense>
  );
}

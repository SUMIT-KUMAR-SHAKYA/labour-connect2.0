"use client";

import { useState } from "react";
import { Search, Save, User, Briefcase, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function AdminSupportPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Mock Worker State
  const [worker, setWorker] = useState({
    name: "Rajesh Kumar",
    skill: "Certified Electrician",
    isVerified: false,
    mobile: "9876543210",
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.length < 10) return;
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setHasSearched(true);
    }, 800);
  };

  const handleSave = () => {
    // Mock save
    alert("Changes saved successfully as Admin!");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center py-12 px-6">
      <div className="w-full max-w-2xl flex flex-col gap-10">
        
        {/* ── Header ── */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between mb-2">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black text-xs">
                LC
              </div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                Admin<span className="text-blue-600">Support</span>
              </span>
            </Link>
            <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold border border-red-100">
              Restricted Access
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Worker Support & Moderation</h1>
          <p className="text-slate-500 text-sm">
            Bypass OTPs and directly edit worker profiles for support requests.
          </p>
        </div>

        {/* ── Top Section: Prominent Search Bar ── */}
        <form onSubmit={handleSearch} className="flex flex-col gap-3">
          <label className="text-sm font-semibold text-slate-700">
            Search by Registered Mobile Number
          </label>
          <div className="relative flex items-center">
            <Search className="absolute left-4 text-slate-400" size={20} strokeWidth={2.5} />
            <input
              type="text"
              inputMode="numeric"
              maxLength={10}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.replace(/\D/g, ""))}
              placeholder="e.g. 9876543210"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-32 text-slate-900 font-semibold text-lg focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
            />
            <button
              type="submit"
              disabled={searchQuery.length < 10 || isSearching}
              className="absolute right-2 top-2 bottom-2 px-6 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 transition-all disabled:opacity-50"
            >
              {isSearching ? "Searching..." : "Search"}
            </button>
          </div>
        </form>

        {/* ── Middle Section: Worker Profile Edit Card ── */}
        {hasSearched && (
          <div className="bg-slate-50 rounded-[32px] border border-slate-100 p-8 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-2xl">
                {worker.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-slate-900">{worker.name}</h2>
                <p className="text-slate-500 text-sm">Mobile: +91 {worker.mobile}</p>
              </div>
            </div>

            <div className="h-px bg-slate-200" />

            <div className="flex flex-col gap-5">
              {/* Edit Name */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <User size={14} /> Full Name
                </label>
                <input
                  type="text"
                  value={worker.name}
                  onChange={(e) => setWorker({ ...worker, name: e.target.value })}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>

              {/* Edit Skill */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Briefcase size={14} /> Primary Skill
                </label>
                <input
                  type="text"
                  value={worker.skill}
                  onChange={(e) => setWorker({ ...worker, skill: e.target.value })}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>

              {/* Edit Verification Status */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <ShieldCheck size={14} /> Verification Status
                </label>
                <div className="flex items-center gap-3 mt-1">
                  <button
                    onClick={() => setWorker({ ...worker, isVerified: true })}
                    className={`flex-1 flex justify-center items-center gap-2 py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                      worker.isVerified 
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700" 
                        : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                    }`}
                  >
                    <ShieldCheck size={16} /> Verified
                  </button>
                  <button
                    onClick={() => setWorker({ ...worker, isVerified: false })}
                    className={`flex-1 flex justify-center items-center gap-2 py-3 rounded-xl font-bold text-sm border-2 transition-all ${
                      !worker.isVerified 
                        ? "border-red-400 bg-red-50 text-red-600" 
                        : "border-slate-200 bg-white text-slate-400 hover:border-slate-300"
                    }`}
                  >
                    <ShieldAlert size={16} /> Unverified
                  </button>
                </div>
              </div>
            </div>

            {/* ── Bottom Section: Action ── */}
            <button
              onClick={handleSave}
              className="mt-4 w-full flex items-center justify-center gap-2 py-4 rounded-full bg-blue-600 text-white font-bold text-base hover:bg-blue-700 transition-all shadow-md hover:shadow-lg hover:shadow-blue-600/20"
            >
              <Save size={18} strokeWidth={2.5} />
              Save Changes as Admin
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

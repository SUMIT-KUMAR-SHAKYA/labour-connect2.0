# Labor Connect: Clean & Production-Ready Refactoring Guide

We are overhauling **Labor Connect** to shift towards a minimalist Light Mode design, unified search mapping, robust access control, and a scalable Supabase database architecture. This guide lays out the folder structure, the precise SQL schema updates, and the implementation code for your new Search Page and Language Selection.

## 1. New Production-Ready Folder Structure

The new structure leverages the Next.js App Router. We separate logic cleanly by placing components, hooks, global context, and helper libraries in `src`.

```text
src/
├── app/
│   ├── layout.tsx         # Root Layout: wraps app with LanguageProvider & Theme
│   ├── page.tsx           # Home Page: Minimalist header, global search bar
│   ├── search/
│   │   └── page.tsx       # New Search Page: Advanced Filtering & Results
│   └── globals.css        # Vanilla CSS: Tailwind imports, light default theme 
├── components/
│   ├── Navbar.tsx         # Clean Navbar with Language Toggle
│   ├── Hero.tsx           # Minimalist Hero Section with simple fades
│   ├── LanguagePopup.tsx  # Initial i18n selection pop-up
│   ├── GlobalSearch.tsx   # Single Search Bar that redirects to /search
│   └── workers/
│       ├── WorkerCard.tsx # Clean cards with "Verified" status badge
│       └── ProtectedContact.tsx # "Login to View" wall for Contacts
├── context/
│   └── LanguageContext.tsx # Context for en/hi/local state & local storage
├── hooks/
│   └── useAuth.ts         # User authentication state wrapping Supabase
├── lib/
│   ├── supabaseClient.ts  # Supabase client initialization
│   └── translations.ts    # Dictionary for English, Hindi, Local
└── middleware.ts          # Edge middleware (Optional: route protection)
```

**What’s Changing?**
- **Single Search Bar:** The complex UI search boxes are removed. We use one unified `GlobalSearch.tsx` which pushes to `src/app/search/page.tsx`.
- **Light Theme & Clean Animations:** Background complexity is removed. Framer Motion is simplified to basic `opacity` and `y` fades.
- **Inter Font:** We will inject `Inter` via `next/font/google` in `layout.tsx`.

---

## 2. Updated Supabase SQL Schema

This new database structure introduces the Unique Custom IDs (W-ID for workers, C-ID for customers), mandates `aadhar_number` for workers, and implements the **Pending/Verified** workflow.

```sql
-- 1. Create secure enum for verification statuses
CREATE TYPE verification_status AS ENUM ('Pending', 'Verified', 'Rejected');

-- 2. Customers Table
CREATE TABLE public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- The C-ID uniquely generated per customer e.g. C-827391
    customer_id VARCHAR(10) UNIQUE NOT NULL DEFAULT ('C-' || floor(random() * 900000 + 100000)::text),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Workers Table
CREATE TABLE public.workers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- The W-ID uniquely generated per worker e.g. W-129485
    worker_id VARCHAR(10) UNIQUE NOT NULL DEFAULT ('W-' || floor(random() * 900000 + 100000)::text),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    daily_rate NUMERIC,
    rating NUMERIC DEFAULT 0,
    -- Mandatory Aadhar for Identity System
    aadhar_number VARCHAR(12) UNIQUE NOT NULL,
    -- Verification Workflow via Admin
    status verification_status DEFAULT 'Pending',
    -- Minimal visibility control
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Ratings & Reviews Table (Customers must have C-ID to leave a review)
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    worker_id UUID REFERENCES public.workers(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS (Row Level Security) Setup
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;

-- Customers can only see Verified & Active workers
CREATE POLICY "Public can view verified workers" 
ON public.workers FOR SELECT 
USING (status = 'Verified' AND is_active = true);

-- Workers can read/update their own profile regardless of status
CREATE POLICY "Workers manage own profile" 
ON public.workers FOR ALL 
USING (auth.uid() = user_id);
```

---

## 3. Language Selection Logic

A clean, modern popup that forces selection on the first visit, coupled with a Navbar dropdown. (Since you already implemented `LanguageContext`, this relies on it).

### `src/components/LanguagePopup.tsx`
```tsx
"use client";

import { useLanguage } from "@/context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";

export default function LanguagePopup() {
    const { setLang, showPopup, dismissPopup } = useLanguage();

    if (!showPopup) return null;

    const handleSelect = (lang: "en" | "hi" | "local") => {
        setLang(lang);
        dismissPopup();
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
            >
                <motion.div
                    initial={{ y: 20, scale: 0.95 }}
                    animate={{ y: 0, scale: 1 }}
                    exit={{ y: 20, scale: 0.95 }}
                    className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full"
                >
                    <h2 className="text-2xl font-bold text-slate-900 mb-2 text-center">
                        Choose Language
                    </h2>
                    <p className="text-slate-500 text-sm text-center mb-6">
                        Select your preferred language to continue.
                    </p>

                    <div className="flex flex-col gap-3">
                        <button
                            onClick={() => handleSelect("en")}
                            className="w-full py-3 rounded-lg border border-slate-200 hover:border-slate-800 hover:bg-slate-50 text-slate-800 font-medium transition-colors"
                        >
                            English
                        </button>
                        <button
                            onClick={() => handleSelect("hi")}
                            className="w-full py-3 rounded-lg border border-slate-200 hover:border-slate-800 hover:bg-slate-50 text-slate-800 font-medium transition-colors"
                        >
                            हिन्दी (Hindi)
                        </button>
                        <button
                            onClick={() => handleSelect("local")}
                            className="w-full py-3 rounded-lg border border-slate-200 hover:border-slate-800 hover:bg-slate-50 text-slate-800 font-medium transition-colors"
                        >
                            Local (Hinglish)
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}

```

*Important:* Render `<LanguagePopup />` inside `src/app/layout.tsx` so it overlays globally.

---

## 4. Advanced Search Page Logic

This replaces the overly-complex search boxes. The user types on the homepage, hits enter, and is redirected to `/search?q=query`. 

### `src/app/search/page.tsx`
```tsx
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/supabaseClient"; // Fixed to point to root app's client
import { Loader2 } from "lucide-react";
// import WorkerCard from "@/components/workers/WorkerCard"; // Based on your clean component approach

export default function SearchPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [minRating, setMinRating] = useState(0);

    useEffect(() => {
        const fetchSearch = async () => {
            setLoading(true);
            
            // Core Search: Search by name or category, filter by 'Verified' implicitly via RLS
            let request = supabase.from("workers").select("*");
            
            if (query) {
                // Allows searching text within the role/category or name
                request = request.or(`category.ilike.%${query}%,name.ilike.%${query}%`);
            }
            if (categoryFilter !== "All") {
                request = request.eq("category", categoryFilter);
            }
            if (minRating > 0) {
                request = request.gte("rating", minRating);
            }

            const { data } = await request;
            setWorkers(data || []);
            setLoading(false);
        };

        fetchSearch();
    }, [query, categoryFilter, minRating]);

    return (
        <div className="min-h-screen bg-slate-50 pt-24 px-6 md:px-12">
            <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
                
                {/* Fixed Filters Sidebar */}
                <aside className="w-full md:w-1/4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
                    <h3 className="font-bold text-lg mb-4 text-slate-800">Filters</h3>
                    
                    <div className="mb-6">
                        <label className="text-sm font-medium text-slate-600 block mb-2">Category</label>
                        <select 
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-slate-800"
                        >
                            <option value="All">All Categories</option>
                            <option value="Painter">Painter</option>
                            <option value="Plumber">Plumber</option>
                            <option value="Electrician">Electrician</option>
                            <option value="Carpenter">Carpenter</option>
                        </select>
                    </div>

                    <div className="mb-6">
                        <label className="text-sm font-medium text-slate-600 block mb-2">Minimum Rating</label>
                        <input 
                            type="range" min="0" max="5" step="1" 
                            value={minRating}
                            onChange={(e) => setMinRating(parseInt(e.target.value))}
                            className="w-full accent-slate-800" 
                        />
                        <div className="text-xs text-slate-500 mt-2">{minRating} Stars & up</div>
                    </div>
                </aside>

                {/* Results Area */}
                <main className="w-full md:w-3/4">
                    <h1 className="text-2xl font-bold text-slate-900 mb-6">
                        {query ? `Search Results for "${query}"` : "Find Workers"}
                    </h1>

                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="animate-spin text-slate-400 w-8 h-8" />
                        </div>
                    ) : workers.length === 0 ? (
                        <div className="text-center py-20 bg-white shadow-sm border border-slate-100 rounded-xl">
                            <p className="text-slate-500">No workers found matching your criteria.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {workers.map((worker: any) => (
                                <div key={worker.id} className="p-4 border rounded shadow-sm bg-white">
                                    {/* Mock worker card for preview */}
                                    <h3 className="font-bold">{worker.name}</h3>
                                    <p className="text-sm text-gray-500">{worker.category}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
```

## Adding the "Login to View" Protect Block

To enforce that customers must be logged in to view a worker's phone number, use the new `useAuth` hook:

```tsx
import { useAuth } from "@/hooks/useAuth";
import { Lock } from "lucide-react";

export function ContactReveal({ phone }: { phone: string }) {
    const { user, loading } = useAuth();

    if (loading) return <div className="h-10 bg-slate-100 animate-pulse rounded" />;

    if (!user) {
        return (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
                <Lock className="w-4 h-4 mx-auto text-slate-400 mb-1" />
                <p className="text-xs font-semibold text-slate-700">Login to View Contact</p>
                <button className="text-[10px] text-blue-600 underline mt-1">Sign in as Customer</button>
            </div>
        );
    }

    return (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
            <p className="text-sm font-bold text-green-700">{phone}</p>
        </div>
    );
}
```

"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App Router Error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mb-6">
        <AlertCircle className="w-7 h-7 text-red-500" />
      </div>
      <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
        Something went wrong!
      </h2>
      <p className="text-slate-500 text-sm max-w-md mb-8 leading-relaxed">
        {error?.message || "An unexpected error occurred while rendering this page."}
      </p>
      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 transition-all shadow-sm"
      >
        <RefreshCw size={16} />
        Try Again
      </button>
    </div>
  );
}



"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface BackButtonProps {
    fallbackUrl?: string;
    label?: string;
}

export default function BackButton({ fallbackUrl = "/", label }: BackButtonProps) {
    const router = useRouter();

    return (
        <button
            onClick={() => {
                if (window.history.length > 2) {
                    router.back();
                } else {
                    router.push(fallbackUrl);
                }
            }}
            className="flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold py-2 px-3 rounded-xl transition-all"
            aria-label="Go Back"
        >
            <ArrowLeft size={18} />
            {label && <span className="text-sm">{label}</span>}
        </button>
    );
}

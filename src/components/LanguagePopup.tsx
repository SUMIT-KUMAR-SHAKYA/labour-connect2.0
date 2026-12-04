"use client";

import { useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import { Languages, X, Check } from "lucide-react";
import { usePathname } from "next/navigation";

export default function LanguagePopup() {
    const { lang, setLang, t, showPopup, openPopup, dismissPopup } = useLanguage();
    const pathname = usePathname();

    useEffect(() => {
        const handleAutoOpen = () => {
            const hasChosen = localStorage.getItem("lc_lang_chosen");
            const sessionShown = sessionStorage.getItem("lc_lang_popup_shown");
            
            if (!hasChosen && !sessionShown) {
                openPopup();
                sessionStorage.setItem("lc_lang_popup_shown", "true");
            }
        };

        if (pathname === "/") {
            if ((window as any).lc_preloader_done) {
                handleAutoOpen();
            } else {
                const checkFinished = () => {
                    if ((window as any).lc_preloader_done) {
                        handleAutoOpen();
                        window.removeEventListener("lc_preloader_finished", checkFinished);
                    }
                };
                window.addEventListener("lc_preloader_finished", checkFinished);
                return () => window.removeEventListener("lc_preloader_finished", checkFinished);
            }
        }
    }, [pathname, openPopup]);

    const languages = [
        { code: "en", label: "English", sub: "Global" },
        { code: "hi", label: "हिंदी", sub: "Hindi" },
        { code: "mr", label: "मराठी", sub: "Marathi" },
        { code: "bn", label: "বাংলা", sub: "Bengali" },
        { code: "gu", label: "ગુજરાતી", sub: "Gujarati" },
        { code: "ta", label: "தமிழ்", sub: "Tamil" },
        { code: "te", label: "తెలుగు", sub: "Telugu" },
        { code: "pa", label: "ਪੰਜਾਬੀ", sub: "Punjabi" },
    ];

    const selectLang = (code: string) => {
        setLang(code as any);
        localStorage.setItem("lc_lang_chosen", "true");
        dismissPopup();
    };

    return (
        <AnimatePresence>
            {showPopup && (
                <div className="fixed inset-0 z-[11000] flex items-center justify-center px-4">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={dismissPopup}
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" 
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-border"
                    >
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                                        <Languages size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-black text-foreground">{t("lang_select_title")}</h2>
                                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t("lang_platform_pref")}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={dismissPopup}
                                    className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto p-1">
                                {languages.map((l) => (
                                    <button
                                        key={l.code}
                                        onClick={() => selectLang(l.code)}
                                        className={`group p-4 rounded-2xl border-2 transition-all flex flex-col gap-1 items-start relative ${
                                            lang === l.code 
                                            ? "border-primary bg-primary/5 shadow-lg shadow-primary/10 scale-[1.02]" 
                                            : "border-border hover:border-primary/30 hover:bg-muted/50"
                                        }`}
                                    >
                                        <span className={`font-black text-lg ${lang === l.code ? "text-primary" : "text-foreground"}`}>
                                            {l.label}
                                        </span>
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                            {l.sub}
                                        </span>
                                        {lang === l.code && (
                                            <div className="absolute top-3 right-3 text-primary">
                                                <Check size={16} strokeWidth={4} />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={dismissPopup}
                                className="w-full mt-6 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-transform active:scale-95"
                            >
                                {t("lang_continue")}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}


"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import translations, { Lang } from "@/lib/translations";

const LS_KEY = "lc_language";
const VALID_LANGS: Lang[] = ["en", "hi", "mr", "bn", "gu", "ta", "te", "pa"];

function detectLanguage(): Lang {
    if (typeof window === "undefined") return "en";
    const navLang = (navigator.language || "").toLowerCase();
    if (navLang.startsWith("hi")) return "hi";
    if (navLang.startsWith("mr")) return "mr";
    if (navLang.startsWith("bn")) return "bn";
    if (navLang.startsWith("gu")) return "gu";
    if (navLang.startsWith("ta")) return "ta";
    if (navLang.startsWith("te")) return "te";
    if (navLang.startsWith("pa")) return "pa";
    return "en";
}

interface LanguageContextValue {
    lang: Lang;
    setLang: (lang: Lang) => void;
    t: (key: string) => string;
    showPopup: boolean;
    openPopup: () => void;
    dismissPopup: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [lang, setLangState] = useState<Lang>("en");
    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem(LS_KEY) as Lang | null;
        let activeLang: Lang = "en";
        if (saved && VALID_LANGS.includes(saved)) {
            activeLang = saved;
        } else {
            activeLang = detectLanguage();
            localStorage.setItem(LS_KEY, activeLang);
        }
        setLangState(activeLang);
        if (typeof document !== "undefined") {
            document.documentElement.setAttribute("data-lang", activeLang);
            document.documentElement.setAttribute("lang", activeLang);
        }
    }, []);

    const setLang = (newLang: Lang) => {
        setLangState(newLang);
        localStorage.setItem(LS_KEY, newLang);
        if (typeof document !== "undefined") {
            document.documentElement.setAttribute("data-lang", newLang);
            document.documentElement.setAttribute("lang", newLang);
        }
    };

    const openPopup = () => setShowPopup(true);
    const dismissPopup = () => setShowPopup(false);

    const t = (key: string): string => {
        return translations[lang]?.[key] ?? translations["en"]?.[key] ?? key;
    };

    return (
        <LanguageContext.Provider value={{ lang, setLang, t, showPopup, openPopup, dismissPopup }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage(): LanguageContextValue {
    const ctx = useContext(LanguageContext);
    if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
    return ctx;
}


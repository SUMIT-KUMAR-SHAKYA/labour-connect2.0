"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import translations, { Lang } from "@/lib/translations";

const LS_KEY = "lc_language";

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
        if (saved && ["en", "hi", "local", "pa", "ta", "te"].includes(saved)) {
            setLangState(saved);
        }
    }, []);

    const setLang = (newLang: Lang) => {
        setLangState(newLang);
        localStorage.setItem(LS_KEY, newLang);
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

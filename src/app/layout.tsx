import type { Metadata } from "next";
import {
    Plus_Jakarta_Sans,
    Noto_Sans_Devanagari,
    Noto_Sans_Bengali,
    Noto_Sans_Gujarati,
    Noto_Sans_Tamil,
    Noto_Sans_Telugu,
    Noto_Sans_Gurmukhi,
} from "next/font/google";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import LanguagePopup from "@/components/LanguagePopup";
import "@/app/globals.css";

const jakartaSans = Plus_Jakarta_Sans({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-jakarta",
    weight: ["400", "500", "600", "700", "800"],
});

const devanagari = Noto_Sans_Devanagari({
    subsets: ["devanagari"],
    display: "swap",
    variable: "--font-devanagari",
    weight: ["400", "500", "600", "700"],
});

const bengali = Noto_Sans_Bengali({
    subsets: ["bengali"],
    display: "swap",
    variable: "--font-bengali",
    weight: ["400", "500", "600", "700"],
});

const gujarati = Noto_Sans_Gujarati({
    subsets: ["gujarati"],
    display: "swap",
    variable: "--font-gujarati",
    weight: ["400", "500", "600", "700"],
});

const tamil = Noto_Sans_Tamil({
    subsets: ["tamil"],
    display: "swap",
    variable: "--font-tamil",
    weight: ["400", "500", "600", "700"],
});

const telugu = Noto_Sans_Telugu({
    subsets: ["telugu"],
    display: "swap",
    variable: "--font-telugu",
    weight: ["400", "500", "600", "700"],
});

const gurmukhi = Noto_Sans_Gurmukhi({
    subsets: ["gurmukhi"],
    display: "swap",
    variable: "--font-gurmukhi",
    weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "LabourConnect – Find Trusted Local Professionals",
    description: "Connect with verified, background-checked skilled workers near you. Plumbers, electricians, carpenters and more. Book in minutes on LabourConnect.",
    keywords: "hire workers, find electrician, find plumber, local professionals, LabourConnect, skilled workers India",
    manifest: "/manifest.json",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`${jakartaSans.variable} ${devanagari.variable} ${bengali.variable} ${gujarati.variable} ${tamil.variable} ${telugu.variable} ${gurmukhi.variable} font-sans antialiased min-h-screen`}
                suppressHydrationWarning
            >
                <LanguageProvider>
                    <LanguagePopup />
                    {children}
                    <Toaster richColors position="top-center" theme="system" />
                </LanguageProvider>
            </body>
        </html>
    );
}




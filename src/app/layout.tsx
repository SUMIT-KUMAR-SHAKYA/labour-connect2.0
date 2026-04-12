import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/context/LanguageContext";
import LanguagePopup from "@/components/LanguagePopup";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
    title: "LabourConnect - Find Verified Workers Nearby",
    description: "Connect with skilled local workers instantly. Find electricians, plumbers, carpenters, and more near you on LabourConnect.",
    keywords: "labour, hire workers, local talent, skilled workers, labour connect",
    manifest: "/manifest.json",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.className} bg-background text-foreground antialiased transition-colors min-h-screen`} suppressHydrationWarning>
                <LanguageProvider>
                    <LanguagePopup />
                    {children}
                    <Toaster richColors position="top-center" theme="system" />
                </LanguageProvider>
            </body>
        </html>
    );
}

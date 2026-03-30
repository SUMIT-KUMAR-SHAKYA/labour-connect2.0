import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
    title: "LabourConnect – Hire Trusted Local Talent",
    description:
        "Connect with skilled local workers instantly. Find verified professionals for any job – construction, carpentry, plumbing, electrical, and more.",
    keywords: "labour, hire workers, local talent, skilled workers, labour connect",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
            </head>
            <body suppressHydrationWarning>
                {children}
                <Toaster richColors position="top-center" theme="dark" />
            </body>
        </html>
    );
}

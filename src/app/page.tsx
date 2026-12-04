import LandingNavbar from "@/components/landing/LandingNavbar";
import LandingHero from "@/components/landing/LandingHero";
import ServiceCategories from "@/components/landing/ServiceCategories";
import HowItWorks from "@/components/landing/HowItWorks";
import TrustBadge from "@/components/landing/TrustBadge";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import LandingFooter from "@/components/landing/LandingFooter";

/**
 * Root homepage — LabourConnect Landing Page
 * Font (Plus Jakarta Sans) and metadata are managed by the root layout.tsx.
 * All design tokens follow a clean Navy/Indigo system.
 */
export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      {/* ── Navigation ── */}
      <LandingNavbar />

      {/* ── Hero: headline + visual card + stats bar ── */}
      <LandingHero />

      {/* ── Service Categories ── */}
      <ServiceCategories />

      {/* ── How It Works ── */}
      <HowItWorks />

      {/* ── Trust & Safety Banner ── */}
      <TrustBadge />

      {/* ── Customer Testimonials ── */}
      <TestimonialsSection />

      {/* ── Footer: dark CTA + links with Modal popups ── */}
      <LandingFooter />
    </main>
  );
}




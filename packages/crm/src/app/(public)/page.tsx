import type { Metadata } from "next";
import { MarketingNav } from "@/components/avorlio/nav";
import { Hero } from "@/components/avorlio/hero";
import { TrustStrip } from "@/components/avorlio/trust-strip";
import { HomeownerJourney } from "@/components/avorlio/homeowner-journey";
import { HvacServiceGrid } from "@/components/avorlio/hvac-service-grid";
import { FrontOfficeExperience } from "@/components/avorlio/front-office-experience";
import { ExistingWebsiteFlow } from "@/components/avorlio/existing-website-flow";
import { CapabilityGrid } from "@/components/avorlio/capability-grid";
import { ConfigurationSection } from "@/components/avorlio/configuration-section";
import { HowItWorks } from "@/components/avorlio/how-it-works";
import { CredibilitySection } from "@/components/avorlio/credibility-section";
import { FoundingOffer } from "@/components/avorlio/founding-offer";
import { FAQ } from "@/components/avorlio/faq";
import { LeadForm } from "@/components/avorlio/lead-form";
import { FinalCTA } from "@/components/avorlio/final-cta";
import { Footer } from "@/components/avorlio/footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://avorlio.com"),
  title: "Avorlio | 24/7 AI Front Office & Dispatch for Residential HVAC",
  description:
    "Turn missed calls and after-hours website visitors into confirmed appointments. Fully managed AI dispatch and booking for residential HVAC contractors.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Avorlio | 24/7 AI Front Office & Dispatch for Residential HVAC",
    description:
      "Turn missed calls and after-hours website visitors into confirmed appointments. Fully managed AI dispatch and booking for residential HVAC contractors.",
    url: "https://avorlio.com",
    siteName: "Avorlio",
    type: "website",
    images: [{ url: "/brand/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Avorlio | 24/7 AI Front Office & Dispatch for Residential HVAC",
    description:
      "Turn missed calls and after-hours website visitors into confirmed appointments. Fully managed AI dispatch and booking for residential HVAC contractors.",
    images: ["/brand/twitter-card.png"],
  },
};

export default function AvorlioHomePage() {
  return (
    <div className="min-h-screen bg-[#080A0E] text-[#F7F5F0] selection:bg-emerald-500/20 selection:text-emerald-300 antialiased overflow-x-hidden">
      {/* 1. NAVIGATION */}
      <MarketingNav />

      <main>
        {/* 2. HERO */}
        <Hero />

        {/* 3. TRUST / POSITIONING STRIP */}
        <TrustStrip />

        {/* 4. HOMEOWNER JOURNEY */}
        <HomeownerJourney />

        {/* 5. HVAC SERVICE USE CASES */}
        <HvacServiceGrid />

        {/* 6. PRODUCT EXPERIENCE / AI FRONT OFFICE */}
        <FrontOfficeExperience />

        {/* 7. EXISTING WEBSITE + CALENDAR */}
        <ExistingWebsiteFlow />

        {/* 8. WHAT AVORLIO HANDLES */}
        <CapabilityGrid />

        {/* 9. CONFIGURATION / DONE-FOR-YOU */}
        <ConfigurationSection />

        {/* 10. HOW IT WORKS */}
        <HowItWorks />

        {/* 11. PROOF / CREDIBILITY */}
        <CredibilitySection />

        {/* 12. FOUNDING OFFER */}
        <FoundingOffer />

        {/* 13. FAQ */}
        <FAQ />

        {/* 14. LEAD INTAKE FORM */}
        <LeadForm />

        {/* 15. FINAL CTA */}
        <FinalCTA />
      </main>

      {/* 16. FOOTER */}
      <Footer />
    </div>
  );
}

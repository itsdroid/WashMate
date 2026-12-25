import { CallToAction } from "@/components/landing/CallToAction";
import { DashboardPreview } from "@/components/landing/DashboardPreview";
import { EarlyAccess } from "@/components/landing/EarlyAccess";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Navbar } from "@/components/landing/Navbar";
import { ValueStrip } from "@/components/landing/ValueStrip";

export default function LandingPage() {
    return (
    <div className="on-dark min-h-screen bg-background">
      <Navbar />
      <main>
        <Hero />
        <ValueStrip />
        <Features />
        <HowItWorks />
        <DashboardPreview />
        <CallToAction />
        <EarlyAccess />
      </main>
      <Footer />
    </div>
  );
}
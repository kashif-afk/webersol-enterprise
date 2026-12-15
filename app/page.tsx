import React from "react";
import { DynamicHero } from "../components/DynamicHero";
import { ServiceSwitcher } from "../components/ServiceSwitcher";
import { SDLCDiagram } from "../components/SDLCDiagram";
import { InteractiveEstimator } from "../components/InteractiveEstimator";
import { CaseStudyShowcase } from "../components/CaseStudyShowcase";
import { TrustedCompanies } from "../components/TrustedCompanies";
import { ContactSection } from "../components/ContactSection";
import { HomeFaq } from "../components/HomeFaq";

export default function Home() {
  return (
    <main className="min-h-screen bg-obsidian">
      <DynamicHero />
      <ServiceSwitcher />
      <SDLCDiagram />
      <InteractiveEstimator />
      <CaseStudyShowcase />
      <TrustedCompanies />
      <HomeFaq />
      <ContactSection />
    </main>
  );
}
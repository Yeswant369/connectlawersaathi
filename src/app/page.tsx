"use client"

import { Navbar } from "@/components/site/navbar"
import { HeroSection } from "@/components/site/hero"
import { TrustSection } from "@/components/site/trust-section"
import { PracticeAreasSection } from "@/components/site/practice-areas"
import { HowItWorksSection } from "@/components/site/how-it-works"
import { FaqSection } from "@/components/site/faq"
import { ConsultationForm } from "@/components/site/consultation-form"
import { ContactCTA, Footer } from "@/components/site/footer"
import { StickyMobileCta } from "@/components/site/sticky-mobile-cta"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <TrustSection />
          <PracticeAreasSection />
          <HowItWorksSection />
          <FaqSection />
          <ConsultationForm />
          <ContactCTA />
        </main>
        <Footer />
        <StickyMobileCta />
      </div>
    </div>
  )
}

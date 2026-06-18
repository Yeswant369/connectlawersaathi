"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useViewStore } from "@/lib/view-store"
import { Navbar } from "@/components/site/navbar"
import { HeroSection } from "@/components/site/hero"
import { TrustSection } from "@/components/site/trust-section"
import { PracticeAreasSection } from "@/components/site/practice-areas"
import { HowItWorksSection } from "@/components/site/how-it-works"
import { TestimonialsSection } from "@/components/site/testimonials"
import { FaqSection } from "@/components/site/faq"
import { ConsultationForm } from "@/components/site/consultation-form"
import { ContactCTA, Footer } from "@/components/site/footer"
import { StickyMobileCta } from "@/components/site/sticky-mobile-cta"
import { LoginView } from "@/components/dashboard/login-view"
import { DashboardView } from "@/components/dashboard/dashboard-view"

export default function Home() {
  const view = useViewStore((s) => s.view)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AnimatePresence mode="wait">
        {view === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex-1"
          >
            <Navbar />
            <main className="flex-1">
              <HeroSection />
              <TrustSection />
              <PracticeAreasSection />
              <HowItWorksSection />
              <TestimonialsSection />
              <FaqSection />
              <ConsultationForm />
              <ContactCTA />
            </main>
            <Footer />
            <StickyMobileCta />
          </motion.div>
        )}

        {view === "login" && (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex"
          >
            <LoginView />
          </motion.div>
        )}

        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 flex"
          >
            <DashboardView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

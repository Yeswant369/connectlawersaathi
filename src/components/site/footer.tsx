"use client"

import { motion } from "framer-motion"
import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  ArrowRight,
  Clock,
} from "lucide-react"
import { lawyerProfile, lawyerInitials } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"
import { useViewStore } from "@/lib/view-store"

export function ContactCTA() {
  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl bg-ink text-background p-8 sm:p-12 lg:p-16"
        >
          {/* Gold gradient */}
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(circle at 80% 30%, oklch(0.78 0.13 75 / 0.4) 0%, transparent 50%)",
            }}
          />
          <div className="absolute inset-0 bg-grain opacity-20" />

          <div className="relative z-10 grid lg:grid-cols-[1.5fr_1fr] gap-8 items-center">
            <div>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-tight">
                Don&rsquo;t wait.{" "}
                <span className="text-gradient-gold">
                  Get legal help now.
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-background/70 max-w-lg">
                Every day you delay can cost you. Speak with{" "}
                {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")} today —
                your case deserves sharp, focused, multilingual counsel.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="bg-accent text-ink hover:bg-accent/90 h-12 px-6 gap-2 group"
                  onClick={() =>
                    document
                      .getElementById("consult")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Book Consultation
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-6 gap-2 border-background/20 text-background hover:bg-background/10 hover:text-background"
                  onClick={() =>
                    (window.location.href = `tel:${lawyerProfile.PHONE.replace(/\s/g, "")}`)
                  }
                >
                  <Phone className="w-4 h-4" />
                  {lawyerProfile.PHONE}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-background/5 backdrop-blur p-3 border border-background/10">
                <Clock className="w-4 h-4 text-accent mb-1.5" />
                <div className="text-background/60 uppercase tracking-wide text-[10px]">
                  Hours
                </div>
                <div className="text-background font-medium">Mon–Sat</div>
                <div className="text-background/80">9 AM – 7 PM IST</div>
              </div>
              <div className="rounded-xl bg-background/5 backdrop-blur p-3 border border-background/10">
                <MessageCircle className="w-4 h-4 text-accent mb-1.5" />
                <div className="text-background/60 uppercase tracking-wide text-[10px]">
                  WhatsApp
                </div>
                <div className="text-background font-medium">Chat now</div>
                <div className="text-background/80">
                  {lawyerProfile.WHATSAPP}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export function Footer() {
  const { setView } = useViewStore()
  return (
    <footer className="relative bg-ink text-background mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <div className="grid lg:grid-cols-[2fr_1fr_1fr_1.5fr] gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              {lawyerProfile.LOGO ? (
                <div className="w-10 h-10 rounded-xl overflow-hidden ring-1 ring-accent/30">
                  { }
                  <img
                    src={lawyerProfile.LOGO}
                    alt="Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-background/10 flex items-center justify-center ring-1 ring-accent/30">
                  <span className="text-[12px] font-serif-display text-gradient-gold">
                    {lawyerInitials}
                  </span>
                </div>
              )}
              <div>
                <div className="font-serif-display text-lg">
                  {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")}
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-background/50">
                  {lawyerProfile.LAW_FIRM_NAME}
                </div>
              </div>
            </div>
            <p className="text-xs text-background/60 max-w-xs leading-relaxed">
              {lawyerProfile.TAGLINE} Based in {lawyerProfile.CITY}.
            </p>
            <div className="mt-4 text-[10px] text-background/40">
              Bar Council Reg: {lawyerProfile.BAR_COUNCIL_NUMBER}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-background/50 mb-3">
              Practice
            </div>
            <ul className="space-y-2 text-xs text-background/70">
              {lawyerProfile.PRACTICE_AREAS.slice(0, 5).map((p) => (
                <li key={p.key}>
                  <button
                    onClick={() =>
                      document
                        .getElementById("practice")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="hover:text-accent transition-colors text-left"
                  >
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Nav */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-background/50 mb-3">
              Navigate
            </div>
            <ul className="space-y-2 text-xs text-background/70">
              <li>
                <button
                  onClick={() =>
                    document
                      .getElementById("how")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="hover:text-accent transition-colors"
                >
                  How it works
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    document
                      .getElementById("trust")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="hover:text-accent transition-colors"
                >
                  Why us
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    document
                      .getElementById("consult")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="hover:text-accent transition-colors"
                >
                  Book consultation
                </button>
              </li>
              <li>
                <button
                  onClick={() => setView("login")}
                  className="hover:text-accent transition-colors"
                >
                  Lawyer login
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-background/50 mb-3">
              Contact
            </div>
            <ul className="space-y-3 text-xs text-background/70">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                <span>{lawyerProfile.OFFICE_ADDRESS}</span>
              </li>
              <li>
                <a
                  href={`tel:${lawyerProfile.PHONE.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 hover:text-accent transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-accent" />
                  {lawyerProfile.PHONE}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${lawyerProfile.EMAIL}`}
                  className="flex items-center gap-2 hover:text-accent transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-accent" />
                  {lawyerProfile.EMAIL}
                </a>
              </li>
            </ul>
            <a
              href={lawyerProfile.GOOGLE_MAPS_LINK}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 text-[11px] text-accent hover:underline"
            >
              Open in Google Maps →
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-background/10 flex flex-col sm:flex-row justify-between gap-3 text-[10px] text-background/40">
          <div>
            © {new Date().getFullYear()} {lawyerProfile.LAW_FIRM_NAME}. All
            rights reserved.
          </div>
          <div className="flex gap-4">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Disclaimer</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

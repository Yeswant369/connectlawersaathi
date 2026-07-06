"use client"

import { motion } from "framer-motion"
import {
  BadgeCheck,
  Layers,
  Languages,
  Clock,
  ShieldCheck,
  CalendarCheck,
} from "lucide-react"
import { lawyerProfile } from "@/lib/lawyer-profile"

const VALUE_PROPS = [
  {
    icon: BadgeCheck,
    label: "Verified advocates",
    sub: "Every listed advocate is Bar Council registered",
  },
  {
    icon: Layers,
    label: `${lawyerProfile.PRACTICE_AREAS.length} practice areas`,
    sub: "Focused expertise across common legal matters",
  },
  {
    icon: Languages,
    label: "Multilingual counsel",
    sub: lawyerProfile.LANGUAGES.join(" · "),
  },
  {
    icon: ShieldCheck,
    label: "Secure & confidential",
    sub: "Encrypted intake, shared only with your advocate",
  },
  {
    icon: CalendarCheck,
    label: "Book in minutes",
    sub: "Submit once, get confirmed by email",
  },
  {
    icon: Clock,
    label: "Transparent fees",
    sub: "Consultation cost shown before you book",
  },
]

export function TrustSection() {
  return (
    <section id="trust" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
            <span className="w-1 h-1 rounded-full bg-accent" />
            Why clients choose us
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
            Built on trust.{" "}
            <span className="text-gradient-gold">Powered by precision.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground max-w-xl">
            Connect with verified advocates across {lawyerProfile.PRACTICE_AREAS.length}{" "}
            practice areas, compare their expertise, and book a consultation —
            with secure, confidential intake from the first message.
          </p>
        </motion.div>

        {/* Value props grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {VALUE_PROPS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-6 hover:shadow-premium transition-shadow group flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
                <s.icon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-base font-serif-display text-ink">
                  {s.label}
                </div>
                <div className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {s.sub}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Availability strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 glass-strong rounded-3xl p-6 sm:p-8 grid sm:grid-cols-3 gap-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-ink flex items-center justify-center shrink-0">
              <BadgeCheck className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                Verified directory
              </div>
              <div className="text-sm font-medium text-ink leading-snug">
                Choose from Bar Council registered advocates
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-ink flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                Languages
              </div>
              <div className="text-sm font-medium text-ink leading-snug">
                {lawyerProfile.LANGUAGES.join(" · ")}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Drafting &amp; representation available
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-ink flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                Booking
              </div>
              <div className="text-sm font-medium text-ink leading-snug">
                Submit once, confirmed by email
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Fees shown per advocate before you book
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

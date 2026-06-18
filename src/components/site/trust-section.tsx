"use client"

import { motion } from "framer-motion"
import {
  Award,
  Briefcase,
  Layers,
  Languages,
  Calendar,
  MapPin,
  ShieldCheck,
} from "lucide-react"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { AnimatedCounter } from "./animated-counter"

const STATS = [
  {
    icon: Award,
    label: "Years of Practice",
    value: lawyerProfile.TRUST_STATS.yearsExperience,
    suffix: "+",
  },
  {
    icon: Briefcase,
    label: "Cases Handled",
    value: lawyerProfile.TRUST_STATS.casesHandled,
    suffix: "+",
  },
  {
    icon: Layers,
    label: "Practice Areas",
    value: lawyerProfile.TRUST_STATS.practiceAreas,
  },
  {
    icon: Languages,
    label: "Languages Spoken",
    value: lawyerProfile.TRUST_STATS.languages,
  },
  {
    icon: Calendar,
    label: "Consultations / Week",
    value: 28,
  },
  {
    icon: ShieldCheck,
    label: "Success Rate",
    value: lawyerProfile.TRUST_STATS.successRate,
    suffix: "%",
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
            {lawyerProfile.LAWYER_NAME} brings{" "}
            {lawyerProfile.TRUST_STATS.yearsExperience}+ years of focused
            litigation experience across {lawyerProfile.PRACTICE_AREAS.length}{" "}
            practice areas, with a track record of{" "}
            {lawyerProfile.TRUST_STATS.casesHandled}+ matters handled and a{" "}
            {lawyerProfile.TRUST_STATS.successRate}% resolution rate.
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-5 text-center hover:shadow-premium transition-shadow group"
            >
              <div className="w-10 h-10 mx-auto rounded-xl bg-accent/10 flex items-center justify-center mb-3 group-hover:bg-accent/20 transition-colors">
                <s.icon className="w-5 h-5 text-accent" />
              </div>
              <div className="text-3xl font-serif-display text-ink">
                <AnimatedCounter value={s.value} suffix={s.suffix ?? ""} />
              </div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mt-1">
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Location / availability strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 glass-strong rounded-3xl p-6 sm:p-8 grid sm:grid-cols-3 gap-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-ink flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                Office
              </div>
              <div className="text-sm font-medium text-ink leading-snug">
                {lawyerProfile.OFFICE_ADDRESS}
              </div>
              <a
                href={lawyerProfile.GOOGLE_MAPS_LINK}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-accent hover:underline mt-1 inline-block"
              >
                Open in Google Maps →
              </a>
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
                Drafting &amp; representation in all four
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-ink flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">
                Consultation
              </div>
              <div className="text-sm font-medium text-ink leading-snug">
                {lawyerProfile.CONSULTATION_FEE}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Mon–Sat · 9 AM – 7 PM IST
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

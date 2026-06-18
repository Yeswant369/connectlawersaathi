"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import {
  ArrowRight,
  Phone,
  Sparkles,
  ShieldCheck,
  Languages,
  Clock,
  Star,
} from "lucide-react"
import { AiAssistantOrb } from "./ai-assistant-orb"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"
import { useViewStore } from "@/lib/view-store"

const FLOATING_TRUST = [
  { icon: ShieldCheck, label: "Bar Council Verified", sub: lawyerProfile.BAR_COUNCIL_NUMBER },
  { icon: Languages, label: "Multilingual", sub: lawyerProfile.LANGUAGES.join(" · ") },
  { icon: Clock, label: "Avg Response", sub: `${lawyerProfile.TRUST_STATS.responseMins} min` },
  { icon: Star, label: "Success Rate", sub: `${lawyerProfile.TRUST_STATS.successRate}%` },
]

export function HeroSection() {
  const ref = useRef<HTMLDivElement>(null)
  const { goHome } = useViewStore()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  })
  const y = useTransform(scrollYProgress, [0, 1], [0, 80])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })

  return (
    <section
      id="hero"
      ref={ref}
      className="relative min-h-screen pt-28 pb-20 overflow-hidden"
    >
      {/* Background — layered gradients + grain */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 0%, oklch(0.92 0.06 80 / 0.5) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 80% 30%, oklch(0.78 0.13 75 / 0.12) 0%, transparent 40%)",
          }}
        />
        <div className="absolute inset-0 bg-grain opacity-[0.35]" />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.18 0.01 60) 1px, transparent 1px), linear-gradient(90deg, oklch(0.18 0.01 60) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <motion.div
        style={{ y, opacity }}
        className="relative mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center"
      >
        {/* Left — copy */}
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium text-ink-soft mb-6"
          >
            <Sparkles className="w-3 h-3 text-accent" />
            AI-assisted legal intake · 24×7 callback
            <span className="w-px h-3 bg-border" />
            <span className="text-emerald-600">
              ● Available now
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="font-serif-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.05] tracking-tight text-ink"
          >
            Speak With An{" "}
            <span className="text-gradient-gold">Experienced Lawyer</span>{" "}
            Without The Wait.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-6 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0"
          >
            Describe your legal issue and receive a callback from{" "}
            <span className="text-ink font-medium">
              {lawyerProfile.VOICE_AGENT.name}
            </span>
            , our AI legal assistant, to schedule your consultation with{" "}
            {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")}.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
          >
            <Button
              size="lg"
              className="h-12 px-6 bg-ink text-background hover:bg-ink-soft gap-2 shadow-premium group"
              onClick={() => scrollTo("consult")}
            >
              Book Consultation
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 px-6 glass border-accent/30 hover:border-accent/60 gap-2"
              onClick={() =>
                (window.location.href = `tel:${lawyerProfile.PHONE.replace(/\s/g, "")}`)
              }
            >
              <Phone className="w-4 h-4 text-accent" />
              Call Now
            </Button>
          </motion.div>

          {/* Inline mini trust */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              {lawyerProfile.YEARS_EXPERIENCE}+ yrs experience
            </span>
            <span className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-accent" />
              {lawyerProfile.LANGUAGES.length} languages
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-accent" />
              {lawyerProfile.TRUST_STATS.casesHandled}+ cases
            </span>
          </motion.div>
        </div>

        {/* Right — Portrait + AI orb + floating trust indicators + booking preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex items-center justify-center min-h-[460px]"
        >
          {/* Portrait card (left of orb, lg only) */}
          {lawyerProfile.PROFILE_IMAGE && (
            <motion.div
              initial={{ opacity: 0, x: -30, rotate: -3 }}
              animate={{ opacity: 1, x: 0, rotate: -3 }}
              transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ rotate: 0, y: -4 }}
              className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 z-20 w-[200px]"
            >
              <div className="relative">
                <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-accent/30 to-transparent blur-lg" />
                <div className="relative rounded-2xl overflow-hidden ring-1 ring-accent/20 shadow-premium">
                  { }
                  <img
                    src={lawyerProfile.PROFILE_IMAGE}
                    alt={`${lawyerProfile.LAWYER_NAME} — Advocate`}
                    className="w-full h-[260px] object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/95 via-ink/70 to-transparent p-3 pt-8">
                    <div className="text-[10px] uppercase tracking-wider text-accent">
                      Your Advocate
                    </div>
                    <div className="text-sm font-serif-display text-background">
                      {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")}
                    </div>
                    <div className="text-[10px] text-background/70">
                      {lawyerProfile.YEARS_EXPERIENCE}+ yrs · {lawyerProfile.LANGUAGES.length} languages
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Floating trust chips around orb */}
          {FLOATING_TRUST.map((t, i) => {
            const positions = [
              "top-2 left-0 sm:-left-6",
              "top-12 right-0 sm:-right-6",
              "bottom-16 left-0 sm:-left-2",
              "bottom-2 right-0 sm:-right-2",
            ]
            return (
              <motion.div
                key={t.label}
                className={`absolute ${positions[i]} glass rounded-2xl p-3 shadow-premium z-20 w-[180px] sm:w-[200px]`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.15, duration: 0.6 }}
                style={{ animation: `float-y 6s ${i * 0.8}s ease-in-out infinite` }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center shrink-0">
                    <t.icon className="w-4 h-4 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      {t.label}
                    </div>
                    <div className="text-[12px] font-semibold text-ink truncate">
                      {t.sub}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}

          {/* Central orb */}
          <div className="relative z-10">
            <AiAssistantOrb size={300} />
          </div>

          {/* Booking preview card (bottom) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 glass-strong rounded-2xl p-4 w-[280px] shadow-premium z-30"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Live booking preview
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Caller</span>
                <span className="font-medium text-ink">+91 ••• ••• 4321</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Case type</span>
                <span className="font-medium text-ink">Property Dispute</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Slot offered</span>
                <span className="font-medium text-accent">Tomorrow · 11:00 AM</span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                  Confirmed
                </span>
                <span className="text-muted-foreground">in 1m 42s</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        onClick={() => scrollTo("trust")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute left-1/2 -translate-x-1/2 bottom-6 text-xs text-muted-foreground flex flex-col items-center gap-2 hover:text-ink transition-colors"
      >
        <span className="tracking-widest uppercase text-[10px]">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="w-px h-8 bg-gradient-to-b from-accent to-transparent"
        />
      </motion.button>
    </section>
  )
}

"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import {
  ArrowRight,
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
  { icon: ShieldCheck, label: "Verified", sub: "Bar Council advocates" },
  { icon: Languages, label: "Multilingual", sub: lawyerProfile.LANGUAGES.join(" · ") },
  { icon: Clock, label: "Confirmation", sub: "By email" },
  { icon: Star, label: "Transparent", sub: "Fees shown upfront" },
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
            Verified advocate directory · Book online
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
            Describe your legal issue, choose a{" "}
            <span className="text-ink font-medium">verified advocate</span>{" "}
            from the directory, and book your consultation. You&rsquo;ll get a
            confirmation by email — no waiting rooms, no phone tag.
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
              Bar Council verified
            </span>
            <span className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-accent" />
              {lawyerProfile.LANGUAGES.length} languages
            </span>
            <span className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-accent" />
              Secure &amp; confidential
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
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                How booking works
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Case type</span>
                <span className="font-medium text-ink">You choose</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Advocate</span>
                <span className="font-medium text-ink">From the directory</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Confirmation</span>
                <span className="font-medium text-accent">By email</span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                  Secure &amp; confidential
                </span>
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

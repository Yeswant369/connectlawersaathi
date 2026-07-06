"use client"

import { motion, useScroll, useTransform } from "framer-motion"
import { useRef } from "react"
import {
  ClipboardList,
  Bot,
  CalendarCheck,
  Scale,
} from "lucide-react"

const STEPS = [
  {
    n: "01",
    icon: ClipboardList,
    title: "Submit your case details",
    body:
      "Fill out a 60-second intake form. Upload documents, drop a voice note, pick a preferred time — whatever fits your situation.",
    accent: "Tell us what happened",
  },
  {
    n: "02",
    icon: Bot,
    title: "Choose your advocate",
    body:
      "Browse verified advocates in the directory, compare practice areas and consultation fees, and pick the one that fits your matter.",
    accent: "Verified directory",
  },
  {
    n: "03",
    icon: CalendarCheck,
    title: "Your consultation is confirmed",
    body:
      "Pick a preferred time and mode — phone, video, or office visit. Your request is logged and you get an email confirmation with all the details.",
    accent: "Confirmed by email",
  },
  {
    n: "04",
    icon: Scale,
    title: "Speak directly with your advocate",
    body:
      "Your consultation happens with the advocate you chose — not a call centre. Get sharp, actionable legal guidance.",
    accent: "Direct lawyer access",
  },
] as const

export function HowItWorksSection() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 20%"],
  })

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

  return (
    <section
      id="how"
      ref={ref}
      className="relative py-24 sm:py-32 overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, oklch(0.92 0.06 80 / 0.3) 0%, transparent 50%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-20 max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
            <span className="w-1 h-1 rounded-full bg-accent" />
            How it works
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
            From legal worry to booked consultation —{" "}
            <span className="text-gradient-gold">in under 5 minutes.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            No waiting rooms. No receptionist phone tag. Just submit, get
            called back, confirm, and meet your lawyer.
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical track */}
          <div className="absolute left-8 sm:left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-border">
            <motion.div
              className="absolute top-0 left-0 w-full bg-gradient-to-b from-accent via-accent to-accent/30"
              style={{ height: lineHeight }}
            />
          </div>

          <div className="space-y-16 sm:space-y-24">
            {STEPS.map((step, i) => {
              const isLeft = i % 2 === 0
              return (
                <motion.div
                  key={step.n}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className={`relative grid sm:grid-cols-2 gap-8 items-center ${
                    isLeft ? "" : "sm:[direction:rtl]"
                  }`}
                >
                  {/* Node dot */}
                  <div className="absolute left-8 sm:left-1/2 -translate-x-1/2 z-10">
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3, duration: 0.4 }}
                      className="w-4 h-4 rounded-full bg-accent ring-4 ring-background"
                    >
                      <div className="absolute inset-0 rounded-full bg-accent animate-ping opacity-30" />
                    </motion.div>
                  </div>

                  {/* Content */}
                  <div
                    className={`pl-16 sm:pl-0 sm:[direction:ltr] ${
                      isLeft ? "sm:pr-12 sm:text-right" : "sm:pl-12"
                    }`}
                  >
                    <div
                      className={`inline-flex items-center gap-2 mb-3 text-[11px] uppercase tracking-wider text-accent ${
                        isLeft ? "sm:flex-row-reverse" : ""
                      }`}
                    >
                      <span className="font-serif-display text-2xl text-ink">
                        {step.n}
                      </span>
                      <span className="w-px h-3 bg-border" />
                      <span>{step.accent}</span>
                    </div>
                    <h3 className="font-serif-display text-xl sm:text-2xl text-ink mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.body}
                    </p>
                  </div>

                  {/* Icon panel */}
                  <div
                    className={`hidden sm:block sm:[direction:ltr] ${
                      isLeft ? "sm:pl-12" : "sm:pr-12 sm:order-first"
                    }`}
                  >
                    <motion.div
                      whileHover={{ y: -4 }}
                      className="glass rounded-3xl p-8 aspect-square flex items-center justify-center max-w-[220px] mx-auto shadow-premium"
                    >
                      <div className="relative">
                        <step.icon
                          className="w-14 h-14 text-accent"
                          strokeWidth={1.2}
                        />
                        <div className="absolute -inset-4 rounded-full bg-accent/10 blur-2xl -z-10" />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

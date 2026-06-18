"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import * as Icons from "lucide-react"
import { ArrowUpRight, Scale } from "lucide-react"
import { lawyerProfile, type PracticeArea } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"

function getIcon(name: string) {
  const IconCmp = (Icons as Record<string, Icons.LucideIcon>)[name]
  return IconCmp ?? Scale
}

export function PracticeAreasSection() {
  const [active, setActive] = useState<PracticeArea | null>(null)

  const scrollToConsult = () =>
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" })

  return (
    <section id="practice" className="relative py-24 sm:py-32">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, oklch(0.96 0.01 75 / 0.6) 50%, transparent 100%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
              <span className="w-1 h-1 rounded-full bg-accent" />
              Practice Areas
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
              Six pillars of{" "}
              <span className="text-gradient-gold">focused litigation.</span>
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Every case is approached with sharp drafting, multilingual
              precision, and an unrelenting focus on outcomes.
            </p>
          </div>
          <Button
            variant="outline"
            className="self-start md:self-auto gap-2"
            onClick={scrollToConsult}
          >
            Discuss your case
            <ArrowUpRight className="w-4 h-4" />
          </Button>
        </motion.div>

        {/* Cards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lawyerProfile.PRACTICE_AREAS.map((area, i) => {
            const Icon = getIcon(area.icon)
            const isActive = active?.key === area.key
            return (
              <motion.button
                key={area.key}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                onClick={() => setActive(isActive ? null : area)}
                className={`group relative text-left p-6 rounded-3xl transition-all overflow-hidden ${
                  isActive
                    ? "glass-strong shadow-gold-glow"
                    : "glass hover:shadow-premium"
                }`}
              >
                {/* Hover gradient */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      "radial-gradient(circle at top right, oklch(0.78 0.13 75 / 0.12), transparent 60%)",
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-ink"
                          : "bg-accent/10 group-hover:bg-accent/20"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          isActive ? "text-accent" : "text-accent"
                        }`}
                      />
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      0{i + 1}
                    </div>
                  </div>

                  <h3 className="font-serif-display text-xl text-ink mb-2">
                    {area.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {area.blurb}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {area.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2 py-1 rounded-md text-[10px] font-medium bg-ink/5 text-ink-soft"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-1.5 text-xs text-ink-soft group-hover:text-accent transition-colors">
                    {isActive ? "Tap to collapse" : "Tap to focus"}
                    <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Multi-language drafting callout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-12 glass-strong rounded-3xl p-8 sm:p-10 grid lg:grid-cols-[1fr_auto] gap-6 items-center"
        >
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-accent mb-2">
              Signature capability
            </div>
            <h3 className="font-serif-display text-2xl sm:text-3xl text-ink">
              Powerful legal drafting in{" "}
              <span className="text-gradient-gold">
                English, Telugu, Hindi &amp; Tamil.
              </span>
            </h3>
            <p className="mt-3 text-sm text-muted-foreground max-w-2xl">
              Notices, petitions, affidavits and written submissions drafted
              in the language your case demands — ensuring clarity for clients
              and precision for the bench. Regional-language drafting is one of
              the most underrated advantages in lower-court litigation.
            </p>
          </div>
          <Button
            size="lg"
            className="bg-ink text-background hover:bg-ink-soft gap-2 h-12 px-6"
            onClick={scrollToConsult}
          >
            Get a draft started
            <ArrowUpRight className="w-4 h-4" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

"use client"

import { motion } from "framer-motion"
import { Star, Quote, ArrowRight } from "lucide-react"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"

export function TestimonialsSection() {
  const scrollToConsult = () =>
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" })

  return (
    <section id="testimonials" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14 max-w-2xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
            <span className="w-1 h-1 rounded-full bg-accent" />
            Client Voices
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
            Real cases.{" "}
            <span className="text-gradient-gold">Real outcomes.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            320+ matters handled across Andhra Pradesh. Here&rsquo;s what clients
            say after their case closed.
          </p>
        </motion.div>

        {/* Masonry-style grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5">
          {lawyerProfile.TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              whileHover={{ y: -3 }}
              className="break-inside-avoid glass rounded-2xl p-6 hover:shadow-premium transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <Quote className="w-8 h-8 text-accent/40" />
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star
                      key={j}
                      className="w-3.5 h-3.5 fill-accent text-accent"
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm text-ink leading-relaxed mb-5 italic">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ink to-ink-soft flex items-center justify-center text-accent text-xs font-semibold">
                    {t.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-ink">{t.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {t.role}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] uppercase tracking-wide text-accent bg-accent/10 px-2 py-1 rounded-md">
                  {t.case}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="mt-12 text-center"
        >
          <Button
            size="lg"
            className="bg-ink text-background hover:bg-ink-soft gap-2 h-12 px-6 group"
            onClick={scrollToConsult}
          >
            Join 320+ satisfied clients
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

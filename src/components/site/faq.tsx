"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import { Plus, Minus, HelpCircle, ArrowRight } from "lucide-react"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export function FaqSection() {
  const scrollToConsult = () =>
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" })

  return (
    <section id="faq" className="relative py-24 sm:py-32">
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

      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
            <HelpCircle className="w-3 h-3 text-accent" />
            Questions Answered
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
            Everything you want to{" "}
            <span className="text-gradient-gold">ask before booking.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground max-w-xl mx-auto">
            Straight answers to the questions clients ask most. Still unsure?
            Submit the form and your advocate will clarify at your consultation.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <Accordion
            type="single"
            collapsible
            className="space-y-3"
            defaultValue="faq-0"
          >
            {lawyerProfile.FAQ.map((item, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="glass rounded-2xl px-5 border-none data-[state=open]:shadow-premium transition-shadow"
              >
                <AccordionTrigger className="text-left hover:no-underline py-5 group">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 group-data-[state=open]:bg-accent/20 transition-colors">
                      <span className="text-[11px] font-semibold text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <span className="font-serif-display text-base sm:text-lg text-ink pt-0.5">
                      {item.q}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-5 pt-0 pl-10 pr-2">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="mt-10 text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">
            Still have a question?
          </p>
          <Button
            size="lg"
            variant="outline"
            className="glass border-accent/30 hover:border-accent/60 gap-2 h-12 px-6 group"
            onClick={scrollToConsult}
          >
            Book a consultation
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}

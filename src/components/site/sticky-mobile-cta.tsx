"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState } from "react"
import { Calendar, ArrowRight } from "lucide-react"

/**
 * Sticky bottom CTA bar — mobile only.
 * Appears after the user scrolls past the hero.
 * Thumb-friendly: 56px tall, two clear actions.
 */
export function StickyMobileCta() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero")
      if (!hero) return
      const heroBottom = hero.offsetTop + hero.offsetHeight - 200
      setShow(window.scrollY > heroBottom)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const scrollToConsult = () =>
    document.getElementById("consult")?.scrollIntoView({ behavior: "smooth" })

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-0 inset-x-0 z-40 sm:hidden"
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="glass-strong border-t border-border p-3 shadow-[0_-8px_24px_-12px_oklch(0.18_0.01_60/0.2)]">
            <button
              onClick={scrollToConsult}
              className="w-full flex items-center justify-center gap-2 h-12 px-4 rounded-xl bg-ink text-background font-medium text-sm shadow-premium active:scale-[0.98] transition-transform"
            >
              <Calendar className="w-4 h-4 text-accent" />
              Book Consultation
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

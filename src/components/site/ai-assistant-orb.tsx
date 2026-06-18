"use client"

import { motion } from "framer-motion"
import { useEffect, useState } from "react"

/**
 * Premium AI assistant orb with voice-wave bars.
 * Pure CSS + Framer Motion — no external assets.
 */
export function AiAssistantOrb({ size = 220 }: { size?: number }) {
  const [active, setActive] = useState(true)

  useEffect(() => {
    const id = setInterval(() => setActive((v) => !v), 4000)
    return () => clearInterval(id)
  }, [])

  const bars = Array.from({ length: 28 })

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Pulse rings */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border border-accent/30"
          style={{ width: size * 0.55, height: size * 0.55 }}
          animate={{ scale: [1, 1.8], opacity: [0.5, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            delay: i * 0.8,
            ease: "easeOut",
          }}
        />
      ))}

      {/* Glow */}
      <div
        className="absolute rounded-full blur-3xl"
        style={{
          width: size * 0.85,
          height: size * 0.85,
          background:
            "radial-gradient(circle, oklch(0.78 0.13 75 / 0.5) 0%, transparent 70%)",
        }}
      />

      {/* Orb core */}
      <motion.div
        className="relative rounded-full"
        style={{
          width: size * 0.55,
          height: size * 0.55,
          background:
            "linear-gradient(135deg, oklch(0.22 0.02 55) 0%, oklch(0.32 0.02 55) 50%, oklch(0.22 0.02 55) 100%)",
          boxShadow:
            "inset 0 1px 1px oklch(1 0 0 / 0.1), 0 24px 48px -12px oklch(0.18 0.01 60 / 0.4)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        {/* Gold rim */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, oklch(0.78 0.13 75 / 0) 0%, oklch(0.78 0.13 75 / 0.8) 25%, oklch(0.78 0.13 75 / 0) 50%, oklch(0.78 0.13 75 / 0.6) 75%, oklch(0.78 0.13 75 / 0) 100%)",
            mask: "radial-gradient(circle, transparent 60%, black 62%, black 70%, transparent 72%)",
            WebkitMask:
              "radial-gradient(circle, transparent 60%, black 62%, black 70%, transparent 72%)",
          }}
        />

        {/* Inner voice waves */}
        <div className="absolute inset-0 flex items-center justify-center gap-[3px]">
          {bars.slice(0, 12).map((_, i) => (
            <motion.span
              key={i}
              className="w-[2.5px] rounded-full"
              style={{
                background:
                  "linear-gradient(to top, oklch(0.78 0.13 75), oklch(0.92 0.06 80))",
              }}
              animate={{
                height: active ? [6, 24, 12, 30, 8, 20, 6][i % 7] : 4,
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                repeatType: "mirror",
                delay: i * 0.06,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </motion.div>

      {/* Status badge */}
      <motion.div
        className="absolute -bottom-2 glass px-3 py-1 rounded-full text-[11px] font-medium tracking-wide text-ink-soft flex items-center gap-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </span>
        Nyaya · Listening
      </motion.div>
    </div>
  )
}

/** Standalone voice-wave component — reusable for call status */
export function VoiceWave({
  bars = 24,
  className = "",
  color = "oklch(0.78 0.13 75)",
}: {
  bars?: number
  className?: string
  color?: string
}) {
  return (
    <div className={`flex items-center justify-center gap-[3px] ${className}`}>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full"
          style={{ background: color }}
          animate={{ height: [4, 18, 6, 22, 8, 14, 4][i % 7] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            repeatType: "mirror",
            delay: i * 0.04,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  )
}

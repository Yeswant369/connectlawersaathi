"use client"

import { motion } from "framer-motion"
import { useEffect, useState, useCallback } from "react"
import {
  Scale,
  Calendar as CalendarIcon,
  Clock,
  Phone,
  Video,
  MapPin,
  Loader2,
  ArrowRight,
  Inbox,
  RefreshCw,
  FileText,
} from "lucide-react"
import { useClientAuth } from "@/lib/client-auth"
import { useViewStore } from "@/lib/view-store"
import { Button } from "@/components/ui/button"

interface Booking {
  id: string
  lawyer: string | null
  caseType: string | null
  caseDescription: string | null
  date: string | null
  time: string | null
  meetingType: string | null
  status: "pending" | "confirmed" | "cancelled"
  createdAt: string | null
}

const STATUS_STYLES: Record<Booking["status"], { label: string; className: string; dot: string }> = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-100 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
}

function meetingIcon(type: string | null) {
  const t = (type ?? "").toLowerCase()
  if (t.includes("video")) return Video
  if (t.includes("office") || t.includes("person")) return MapPin
  return Phone
}

function formatDate(value: string | null) {
  if (!value) return "Date to be confirmed"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function MyBookings() {
  const { user, loading: authLoading } = useClientAuth()
  const { goHome, openAuth } = useViewStore()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  const goToBooking = useCallback(() => {
    goHome("consult")
    setTimeout(() => {
      document
        .getElementById("consult")
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 120)
  }, [goHome])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/my-bookings", { cache: "no-store" })
      if (res.status === 401) {
        setError("unauthorized")
        setBookings([])
        return
      }
      const json = await res.json()
      setBookings(Array.isArray(json.bookings) ? json.bookings : [])
    } catch {
      setError("Could not load your consultations. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setLoading(false)
      setError("unauthorized")
      return
    }
    load()
  }, [authLoading, user, load])

  return (
    <section className="relative min-h-screen pt-28 pb-20 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 45% at 50% 0%, oklch(0.78 0.13 75 / 0.08) 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
              <span className="w-1 h-1 rounded-full bg-accent" />
              Your account
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl tracking-tight text-ink">
              My <span className="text-gradient-gold">consultations</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Track the status of every consultation you&rsquo;ve requested.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user && !error && (
              <Button
                variant="outline"
                size="sm"
                onClick={load}
                disabled={loading}
                className="gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            )}
            <Button
              size="sm"
              onClick={goToBooking}
              className="gap-2 bg-ink text-background hover:bg-ink-soft"
            >
              Book new
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </motion.div>

        {/* States */}
        {authLoading || loading ? (
          <div className="glass-strong rounded-3xl p-16 flex items-center justify-center shadow-premium">
            <Loader2 className="w-6 h-6 text-accent animate-spin" />
          </div>
        ) : error === "unauthorized" ? (
          <div className="glass-strong rounded-3xl p-10 sm:p-14 text-center shadow-premium">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-ink flex items-center justify-center mb-5">
              <Scale className="w-7 h-7 text-accent" />
            </div>
            <h3 className="font-serif-display text-2xl text-ink mb-2">
              Sign in to view your consultations
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              Your consultations are private to your account. Sign in to see
              your booking history and status.
            </p>
            <Button
              onClick={openAuth}
              className="gap-2 bg-ink text-background hover:bg-ink-soft"
            >
              Sign in
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : error ? (
          <div className="glass-strong rounded-3xl p-10 text-center shadow-premium">
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button variant="outline" onClick={load} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Try again
            </Button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-strong rounded-3xl p-10 sm:p-14 text-center shadow-premium">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/10 flex items-center justify-center mb-5">
              <Inbox className="w-7 h-7 text-accent" />
            </div>
            <h3 className="font-serif-display text-2xl text-ink mb-2">
              You have no consultations yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              When you book a consultation with a verified advocate, it will
              appear here — book one to get started.
            </p>
            <Button
              onClick={goToBooking}
              className="gap-2 bg-ink text-background hover:bg-ink-soft"
            >
              Book a consultation
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b, i) => {
              const s = STATUS_STYLES[b.status]
              const MeetIcon = meetingIcon(b.meetingType)
              return (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: Math.min(i * 0.05, 0.3) }}
                  className="glass-strong rounded-2xl p-5 sm:p-6 shadow-premium"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-11 h-11 shrink-0 rounded-xl bg-ink flex items-center justify-center ring-1 ring-accent/20">
                        <Scale className="w-5 h-5 text-accent" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">
                          {b.lawyer || "Advocate to be assigned"}
                        </div>
                        {b.caseType && (
                          <div className="text-xs text-muted-foreground truncate">
                            {b.caseType}
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-medium ${s.className}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </div>

                  {b.caseDescription && (
                    <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                      <FileText className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent" />
                      <p className="line-clamp-2">{b.caseDescription}</p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-accent" />
                      {formatDate(b.date)}
                    </span>
                    {b.time && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        {b.time}
                      </span>
                    )}
                    {b.meetingType && (
                      <span className="inline-flex items-center gap-1.5 capitalize">
                        <MeetIcon className="w-3.5 h-3.5 text-accent" />
                        {b.meetingType}
                      </span>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState } from "react"
import {
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Scale,
  Sparkles,
  CheckCircle2,
  KeyRound,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useClientAuth } from "@/lib/client-auth"
import { useViewStore } from "@/lib/view-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Mode = "signin" | "signup" | "forgot" | "recovery"

export function AuthView() {
  const [supabase] = useState(() => createClient())
  const { refresh } = useClientAuth()
  const { goHome } = useViewStore()

  const [mode, setMode] = useState<Mode>("signin")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Land at the top when this view mounts (navbar is fixed).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [])

  // When the client returns from a password-reset email link, Supabase fires a
  // PASSWORD_RECOVERY event — show the "set a new password" form.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("recovery")
        setError(null)
        setNotice(null)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [supabase])

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) throw error
      setNotice("Check your email for a reset link.")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  const handleRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setPassword("")
      setNotice("Password updated. You can now sign in.")
      setMode("signin")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  const goToBooking = () => {
    goHome("consult")
    setTimeout(() => {
      document
        .getElementById("consult")
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 120)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      if (mode === "signup") {
        const cleanPhone = phone.trim().replace(/^(\+91\s*)/, "")
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              phone: cleanPhone ? `+91 ${cleanPhone}` : "",
              city,
              role: "client",
            },
          },
        })
        if (error) throw error
        if (data.session) {
          await refresh()
          goToBooking()
        } else {
          // Email confirmation is on — client must confirm before first login.
          setNotice(
            "Account created. Check your email to confirm, then sign in to book.",
          )
          setMode("signin")
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        await refresh()
        goToBooking()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative min-h-screen pt-28 pb-20 overflow-hidden">
      {/* Background — layered gradients + grain (mirrors the hero) */}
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
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid lg:grid-cols-[1fr_1.05fr] gap-10 lg:gap-16 items-center">
        {/* Left — brand / reassurance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:block"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium text-ink-soft mb-6">
            <Sparkles className="w-3 h-3 text-accent" />
            Your consultations, in one place
          </div>
          <h1 className="font-serif-display text-4xl xl:text-5xl leading-[1.05] tracking-tight text-ink">
            Sign in to book with a{" "}
            <span className="text-gradient-gold">verified advocate.</span>
          </h1>
          <p className="mt-6 text-base text-muted-foreground max-w-md">
            Create your free client account to book consultations, prefill your
            details, and track the status of every request in one place.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: ShieldCheck, label: "Encrypted & confidential by default." },
              { icon: Scale, label: "Choose from Bar Council verified advocates." },
              { icon: CheckCircle2, label: "Track pending & confirmed consultations." },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-ink flex items-center justify-center">
                  <f.icon className="w-4 h-4 text-accent" />
                </div>
                <span className="text-sm text-ink-soft">{f.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right — auth card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto w-full max-w-md"
        >
          <div className="consult-form glass-strong rounded-3xl p-6 sm:p-8 shadow-premium">
            <div className="mb-6">
              <h2 className="font-serif-display text-2xl sm:text-3xl tracking-tight text-ink">
                {mode === "signin"
                  ? "Welcome back"
                  : mode === "signup"
                    ? "Create your account"
                    : mode === "forgot"
                      ? "Reset your password"
                      : "Set a new password"}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {mode === "signin"
                  ? "Sign in to book and manage your consultations."
                  : mode === "signup"
                    ? "It only takes a moment — then you can book right away."
                    : mode === "forgot"
                      ? "Enter your email and we'll send a reset link."
                      : "Choose a new password for your account."}
              </p>
            </div>

            {mode === "forgot" ? (
              <form onSubmit={handleForgot} className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="forgot-email"
                    className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@example.com"
                    className="h-11 bg-background/60"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-ink text-background hover:bg-ink-soft gap-2 shadow-premium group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Please wait…
                    </>
                  ) : (
                    <>
                      Send reset link
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("signin")
                      setError(null)
                      setNotice(null)
                    }}
                    className="text-sm font-medium text-accent hover:text-ink transition-colors"
                  >
                    Back to sign in
                  </button>
                </div>
              </form>
            ) : mode === "recovery" ? (
              <form onSubmit={handleRecovery} className="space-y-4">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="recovery-password"
                    className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" /> New password
                  </Label>
                  <Input
                    id="recovery-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className="h-11 bg-background/60"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {error}
                  </p>
                )}
                {notice && (
                  <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                    {notice}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-ink text-background hover:bg-ink-soft gap-2 shadow-premium group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Please wait…
                    </>
                  ) : (
                    <>
                      Update password
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence initial={false}>
                {mode === "signup" && (
                  <motion.div
                    key="signup-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="auth-name"
                        className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                      >
                        <User className="w-3.5 h-3.5" /> Full Name
                      </Label>
                      <Input
                        id="auth-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required={mode === "signup"}
                        placeholder="Enter your name"
                        className="h-11 bg-background/60"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="auth-phone"
                          className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" /> Phone
                        </Label>
                        <Input
                          id="auth-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit number"
                          className="h-11 bg-background/60"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="auth-city"
                          className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                        >
                          <MapPin className="w-3.5 h-3.5" /> City
                        </Label>
                        <Input
                          id="auth-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Your city"
                          className="h-11 bg-background/60"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <Label
                  htmlFor="auth-email"
                  className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </Label>
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="h-11 bg-background/60"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="auth-password"
                  className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" /> Password
                </Label>
                <Input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  className="h-11 bg-background/60"
                />
              </div>

              {mode === "signin" && (
                <div className="-mt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot")
                      setError(null)
                      setNotice(null)
                    }}
                    className="text-xs font-medium text-accent hover:text-ink transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              )}
              {notice && (
                <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                  {notice}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-ink text-background hover:bg-ink-soft gap-2 shadow-premium group"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Please wait…
                  </>
                ) : (
                  <>
                    {mode === "signin" ? "Sign in" : "Create account"}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </Button>
            </form>
            )}

            {(mode === "signin" || mode === "signup") && (
              <p className="mt-6 text-center text-sm text-muted-foreground">
                {mode === "signin" ? "New here?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "signin" ? "signup" : "signin")
                    setError(null)
                    setNotice(null)
                  }}
                  className="font-medium text-accent hover:text-ink transition-colors"
                >
                  {mode === "signin" ? "Create an account" : "Sign in"}
                </button>
              </p>
            )}

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => goHome()}
                className="text-xs text-muted-foreground hover:text-ink transition-colors"
              >
                ← Back to home
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Your information is encrypted and stored securely.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

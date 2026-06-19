"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { lawyerProfile, lawyerInitials } from "@/lib/lawyer-profile"
import { DEMO_CREDS } from "@/lib/auth"
import { useViewStore } from "@/lib/view-store"
import { useToast } from "@/hooks/use-toast"

export function LoginView() {
  const { setView } = useViewStore()
  const { toast } = useToast()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Login failed")
      localStorage.setItem("lawyer-session", json.session)
      toast({
        title: "Welcome back",
        description: `Signed in as ${json.lawyer}`,
      })
      setView("dashboard")
    } catch (e) {
      toast({
        title: "Login failed",
        description: String(e),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 30%, oklch(0.78 0.13 75 / 0.12) 0%, transparent 60%)",
          }}
        />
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
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <button
          onClick={() => setView("home")}
          className="text-xs text-muted-foreground hover:text-ink mb-6 flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to site
        </button>

        <div className="glass-strong rounded-3xl p-8 shadow-premium">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-ink flex items-center justify-center mb-4 ring-1 ring-accent/30">
              <span className="font-serif-display text-gradient-gold text-base">
                {lawyerInitials}
              </span>
            </div>
            <h1 className="font-serif-display text-2xl text-ink">
              Lawyer Dashboard
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Secure access · {lawyerProfile.LAW_FIRM_NAME}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs uppercase tracking-wide text-ink-soft">
                Email
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="advocate@pavani-legal.in"
                  className="h-11 pl-9 bg-background/60"
                  suppressHydrationWarning
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs uppercase tracking-wide text-ink-soft">
                Password
              </Label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 pl-9 pr-9 bg-background/60"
                  suppressHydrationWarning
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-ink"
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-ink text-background hover:bg-ink-soft gap-2 group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>

          {/* Demo creds hint */}
          <div className="mt-6 p-3 rounded-xl bg-accent/5 border border-accent/15 text-[11px] text-ink-soft">
            <div className="flex items-center gap-1.5 mb-1.5 font-medium text-ink">
              <ShieldCheck className="w-3 h-3 text-accent" />
              Demo credentials
            </div>
            <div>Email: <span className="font-mono">{DEMO_CREDS.email}</span></div>
            <div>Password: <span className="font-mono">{DEMO_CREDS.password}</span></div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

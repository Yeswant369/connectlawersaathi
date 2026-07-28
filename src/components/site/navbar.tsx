"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState } from "react"
import { Menu, X, ArrowRight, CalendarCheck, LogOut, LogIn } from "lucide-react"
import { lawyerProfile, lawyerInitials } from "@/lib/lawyer-profile"
import { useViewStore } from "@/lib/view-store"
import { useClientAuth } from "@/lib/client-auth"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

const NAV_LINKS = [
  { label: "Practice Areas", target: "practice" },
  { label: "How It Works", target: "how" },
  { label: "FAQ", target: "faq" },
  { label: "Contact", target: "consult" },
]

export function Navbar() {
  const { goHome, openAuth, openBookings } = useViewStore()
  const { user, profile, loading, signOut } = useClientAuth()
  const [open, setOpen] = useState(false)

  const handleNav = (target: string) => {
    setOpen(false)
    goHome(target)
    setTimeout(() => {
      document
        .getElementById(target)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
  }

  const displayName = profile?.name?.trim() || user?.email?.split("@")[0] || "Client"
  const initial = displayName.charAt(0).toUpperCase()

  const handleSignOut = async () => {
    setOpen(false)
    await signOut()
    goHome()
  }

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 inset-x-0 z-50 px-4 pt-3"
    >
      <nav className="mx-auto max-w-7xl glass rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between shadow-premium">
        {/* Logo / monogram lockup */}
        <button
          onClick={() => handleNav("hero")}
          className="flex items-center gap-3 group"
        >
          {lawyerProfile.LOGO ? (
            <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-1 ring-accent/30 shadow-sm">
              { }
              <img
                src={lawyerProfile.LOGO}
                alt={`${lawyerProfile.LAW_FIRM_NAME} logo`}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-ink to-ink-soft flex items-center justify-center shadow-sm">
              <span className="text-[11px] font-serif-display text-gradient-gold">
                {lawyerInitials}
              </span>
              <div className="absolute inset-0 rounded-xl ring-1 ring-accent/30" />
            </div>
          )}
          <div className="text-left leading-tight">
            <div className="text-[13px] font-semibold text-ink">
              {lawyerProfile.LAW_FIRM_NAME}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Verified Advocate Directory
            </div>
          </div>
        </button>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <button
              key={l.target}
              onClick={() => handleNav(l.target)}
              className="px-3 py-2 text-sm text-ink-soft hover:text-ink rounded-lg hover:bg-accent/10 transition-colors"
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-2">
          {!loading && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-accent/10 transition-colors"
                  aria-label="Account menu"
                >
                  <span className="w-8 h-8 rounded-full bg-ink flex items-center justify-center ring-1 ring-accent/30">
                    <span className="text-[12px] font-serif-display text-gradient-gold">
                      {initial}
                    </span>
                  </span>
                  <span className="hidden sm:block text-sm font-medium text-ink max-w-[120px] truncate">
                    {displayName}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={openBookings} className="gap-2">
                  <CalendarCheck className="w-4 h-4 text-accent" />
                  My consultations
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleSignOut} className="gap-2">
                  <LogOut className="w-4 h-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            !loading && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-ink-soft hover:text-ink"
                onClick={openAuth}
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign in
              </Button>
            )
          )}
          <Button
            size="sm"
            className="gap-2 bg-ink text-background hover:bg-ink-soft"
            onClick={() => handleNav("consult")}
          >
            Book Consultation
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden mx-auto max-w-7xl mt-2 glass-strong rounded-2xl p-4 shadow-premium"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((l) => (
                <button
                  key={l.target}
                  onClick={() => handleNav(l.target)}
                  className="text-left px-3 py-2.5 text-sm rounded-lg hover:bg-accent/10"
                >
                  {l.label}
                </button>
              ))}
              <div className="my-1 h-px bg-border" />
              {!loading && user ? (
                <>
                  <button
                    onClick={() => {
                      setOpen(false)
                      openBookings()
                    }}
                    className="flex items-center gap-2 text-left px-3 py-2.5 text-sm rounded-lg hover:bg-accent/10"
                  >
                    <CalendarCheck className="w-4 h-4 text-accent" />
                    My consultations
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 text-left px-3 py-2.5 text-sm rounded-lg hover:bg-accent/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setOpen(false)
                    openAuth()
                  }}
                  className="flex items-center gap-2 text-left px-3 py-2.5 text-sm rounded-lg hover:bg-accent/10"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { createClient } from "@/lib/supabase/client"

export interface ClientProfile {
  id: string
  email: string
  name: string
  phone: string
  city: string
}

export interface ClientAuthUser {
  id: string
  email: string | null
}

interface ClientAuthValue {
  user: ClientAuthUser | null
  profile: ClientProfile | null
  loading: boolean
  /** Re-fetch the session + profile from /api/client-me. */
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const ClientAuthContext = createContext<ClientAuthValue | null>(null)

/**
 * Provides CLIENT (end-user) auth state to the intake site. Tracks the Supabase
 * session via the browser client and mirrors the profile from /api/client-me so
 * the booking form can prefill and gate on a signed-in client.
 */
export function ClientAuthProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient())
  const [user, setUser] = useState<ClientAuthUser | null>(null)
  const [profile, setProfile] = useState<ClientProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/client-me", { cache: "no-store" })
      const json = await res.json()
      setUser(json.user ?? null)
      setProfile(json.user ? json.profile ?? null : null)
    } catch {
      setUser(null)
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    let active = true
    // Resolve the current session, then keep in sync with auth changes
    // (sign in / sign out / token refresh across tabs).
    const { data: sub } = supabase.auth.onAuthStateChange(async () => {
      await load()
      if (active) setLoading(false)
    })
    supabase.auth.getSession().then(async () => {
      await load()
      if (active) setLoading(false)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [supabase, load])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }, [supabase])

  return (
    <ClientAuthContext.Provider
      value={{ user, profile, loading, refresh: load, signOut }}
    >
      {children}
    </ClientAuthContext.Provider>
  )
}

export function useClientAuth() {
  const ctx = useContext(ClientAuthContext)
  if (!ctx)
    throw new Error("useClientAuth must be used within a ClientAuthProvider")
  return ctx
}

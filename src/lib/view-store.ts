"use client"

import { create } from "zustand"

export type SiteView = "home" | "auth" | "bookings"

interface ViewState {
  view: SiteView
  activeSection: string | null
  setView: (v: SiteView) => void
  goHome: (section?: string) => void
  openAuth: () => void
  openBookings: () => void
}

export const useViewStore = create<ViewState>((set) => ({
  view: "home",
  activeSection: null,
  setView: (v) => set({ view: v }),
  goHome: (section) =>
    set({ view: "home", activeSection: section ?? null }),
  openAuth: () => set({ view: "auth", activeSection: null }),
  openBookings: () => set({ view: "bookings", activeSection: null }),
}))

/** Scroll helper — waits for view to mount before scrolling */
export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

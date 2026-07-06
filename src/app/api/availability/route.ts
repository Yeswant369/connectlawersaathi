import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

// Canonical chronological order of slots used across the app.
const CANONICAL_ORDER = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
]

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const lawyerId = searchParams.get("lawyerId")
  const date = searchParams.get("date")

  if (!lawyerId || !date) {
    return NextResponse.json({ slots: [] })
  }

  // Parse dd/MM/yyyy -> weekday (0=Sunday..6=Saturday)
  const parts = date.split("/")
  if (parts.length !== 3) {
    return NextResponse.json({ slots: [] })
  }
  const day = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10)
  const year = parseInt(parts[2], 10)
  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) {
    return NextResponse.json({ slots: [] })
  }
  const weekday = new Date(year, month - 1, day).getDay()

  try {
    const [templateRes, overrideRes, apptRes] = await Promise.all([
      db
        .from("WeeklyAvailability")
        .select("slot")
        .eq("lawyerId", lawyerId)
        .eq("weekday", weekday),
      db
        .from("AvailabilityOverride")
        .select("slot, status")
        .eq("lawyerId", lawyerId)
        .eq("date", date),
      db
        .from("Appointment")
        .select("time, status")
        .eq("lawyerId", lawyerId)
        .eq("date", date),
    ])

    if (templateRes.error) console.error("[availability-api] template error:", templateRes.error)
    if (overrideRes.error) console.error("[availability-api] override error:", overrideRes.error)
    if (apptRes.error) console.error("[availability-api] appointment error:", apptRes.error)

    const templateSlots = (templateRes.data ?? []).map((r) => r.slot as string)
    const openSlots = (overrideRes.data ?? [])
      .filter((r) => r.status === "open")
      .map((r) => r.slot as string)
    const blockedSlots = new Set(
      (overrideRes.data ?? [])
        .filter((r) => r.status === "blocked")
        .map((r) => r.slot as string),
    )
    // A slot is TAKEN when status != 'cancelled'
    const bookedSlots = new Set(
      (apptRes.data ?? [])
        .filter((r) => r.status !== "cancelled")
        .map((r) => r.time as string),
    )

    // available = ((templateSlots ∪ open) − blocked − booked)
    const candidate = new Set<string>([...templateSlots, ...openSlots])
    const available = CANONICAL_ORDER.filter(
      (slot) =>
        candidate.has(slot) && !blockedSlots.has(slot) && !bookedSlots.has(slot),
    )

    return NextResponse.json({ slots: available })
  } catch (error) {
    console.error("[availability-api] Server error:", error)
    return NextResponse.json({ slots: [] })
  }
}

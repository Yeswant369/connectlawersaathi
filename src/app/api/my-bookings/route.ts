import { NextResponse } from "next/server"
import { createClient, getClientUser } from "@/lib/supabase/server"

/**
 * GET /api/my-bookings — the logged-in client's consultation requests + their
 * appointment status. RLS scopes rows to this client (clientId = auth.uid()).
 */
export async function GET() {
  const user = await getClientUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("Lead")
    .select(
      `id, caseType, caseDescription, assignedLawyer, leadStatus, appointmentStatus,
       preferredDate, preferredTime, createdAt,
       appointments:Appointment!Appointment_leadId_fkey ( id, date, time, meetingType, status )`
    )
    .eq("clientId", user.id)
    .order("createdAt", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const bookings = (data ?? []).map((l: Record<string, any>) => {
    const appt = (l.appointments ?? [])[0]
    // Client-facing status: cancelled > booked(confirmed) > pending
    const apptStatus = appt?.status
    const status =
      apptStatus === "cancelled" ? "cancelled" : apptStatus === "booked" ? "confirmed" : "pending"
    return {
      id: l.id,
      lawyer: l.assignedLawyer,
      caseType: l.caseType,
      caseDescription: l.caseDescription,
      date: appt?.date ?? l.preferredDate,
      time: appt?.time ?? l.preferredTime,
      meetingType: appt?.meetingType ?? null,
      status,
      createdAt: l.createdAt,
    }
  })

  return NextResponse.json({ bookings })
}

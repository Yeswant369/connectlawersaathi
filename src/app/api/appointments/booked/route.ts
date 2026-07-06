import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { timeSlots } from "@/lib/consultation-schema"
import { getBookedSlotsFromCalendar } from "@/lib/google-calendar"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const date = searchParams.get("date")
  const lawyerId = searchParams.get("lawyerId")
  if (!date) {
    return NextResponse.json({ bookedSlots: [] })
  }

  try {
    // 1. Retrieve taken appointments from the database (lawyer-scoped).
    //    A slot is TAKEN when status != 'cancelled'.
    let query = db
      .from("Appointment")
      .select("time, status")
      .eq("date", date)
      .neq("status", "cancelled")

    if (lawyerId) {
      query = query.eq("lawyerId", lawyerId)
    }

    const { data: dbAppointments, error } = await query

    if (error) {
      console.error("[booked-api] Supabase query error:", error)
    }

    const dbBooked = dbAppointments ? dbAppointments.map((a) => a.time) : []

    // 2. Retrieve booked slots from Google Calendar
    const calendarBooked = await getBookedSlotsFromCalendar(date, timeSlots)

    // 3. Merge both sets of booked slots
    const mergedSlots = Array.from(new Set([...dbBooked, ...calendarBooked]))

    return NextResponse.json({ bookedSlots: mergedSlots })
  } catch (error) {
    console.error("[booked-api] Server error:", error)
    return NextResponse.json({ bookedSlots: [] })
  }
}

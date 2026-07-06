import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { createCalendarEvent } from "@/lib/google-calendar"

export async function GET(req: NextRequest) {
  try {
    // 1. Fetch all scheduled appointments with their lead details
    const { data: appointments, error } = await db
      .from("Appointment")
      .select(`
        id,
        date,
        time,
        meetingType,
        status,
        leadId
      `)
      .eq("status", "scheduled")

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!appointments || appointments.length === 0) {
      return NextResponse.json({ message: "No scheduled appointments found to sync." })
    }

    // Fetch leads details separately to avoid join issues if schema relation is not loaded
    const leadIds = appointments.map((a) => a.leadId)
    const { data: leads, error: leadError } = await db
      .from("Lead")
      .select("id, name, email, phone, caseType, caseDescription")
      .in("id", leadIds)

    if (leadError) {
      return NextResponse.json({ error: leadError.message }, { status: 500 })
    }

    const leadMap = new Map(leads?.map((l) => [l.id, l]))

    let successCount = 0
    let failureCount = 0

    // 2. Create calendar event for each appointment
    for (const app of appointments) {
      const lead = leadMap.get(app.leadId)
      if (!lead) continue

      try {
        const result = await createCalendarEvent({
          fullName: lead.name,
          email: lead.email,
          phone: lead.phone,
          caseType: lead.caseType,
          caseDescription: lead.caseDescription,
          dateStr: app.date,
          timeStr: app.time,
          consultationType: app.meetingType,
        })
        
        if (result) {
          successCount++
        } else {
          failureCount++
        }
      } catch (err) {
        console.error(`Failed to sync appointment ${app.id}:`, err)
        failureCount++
      }
    }

    return NextResponse.json({
      ok: true,
      message: `Sync completed. Successfully synced to calendar: ${successCount}, Failed/Skipped: ${failureCount}`,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

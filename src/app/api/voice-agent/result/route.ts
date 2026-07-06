import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Receives structured booking outcome from voice agent
 * (Vapi / Retell / Bland / ElevenLabs webhook) and:
 *  - updates lead status
 *  - creates appointment row
 *  - updates voice call log
 *  - pushes to Airtable (handled async by n8n in prod)
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 })
  }

  const {
    leadId, // internal database id or leadId
    callSid,
    outcome, // "booked" | "declined" | "follow_up"
    appointmentDate,
    appointmentTime,
    meetingType,
    transcript,
    summary,
  } = body

  // Find lead by either id or leadId
  const { data: lead } = await db
    .from("Lead")
    .select("*")
    .or(`id.eq.${leadId},leadId.eq.${leadId}`)
    .maybeSingle()

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 })
  }

  // Update lead status
  const newLeadStatus =
    outcome === "booked"
      ? "converted"
      : outcome === "follow_up"
        ? "contacted"
        : lead.leadStatus

  await db
    .from("Lead")
    .update({
      leadStatus: newLeadStatus,
      appointmentStatus:
        outcome === "booked" ? "scheduled" : lead.appointmentStatus,
    })
    .eq("id", lead.id)

  // Create appointment if booked
  if (outcome === "booked" && appointmentDate && appointmentTime) {
    const id = crypto.randomUUID()
    const appointmentId = crypto.randomUUID()

    await db.from("Appointment").insert({
      id,
      appointmentId,
      leadId: lead.id,
      lawyerName: lead.assignedLawyer,
      date: appointmentDate,
      time: appointmentTime,
      meetingType: meetingType || "phone",
      status: "scheduled",
    })
  }

  return NextResponse.json({ ok: true })
}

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
    leadId, // internal prisma id or leadId
    callSid,
    outcome, // "booked" | "declined" | "follow_up"
    appointmentDate,
    appointmentTime,
    meetingType,
    transcript,
    summary,
  } = body

  // Find lead by either id or leadId
  const lead = await db.lead.findFirst({
    where: { OR: [{ id: leadId }, { leadId }] },
  })
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 })
  }

  // Update call log
  if (callSid) {
    const log = await db.voiceCallLog.findFirst({
      where: { OR: [{ callSid }, { leadId: lead.id }] },
      orderBy: { createdAt: "desc" },
    })
    if (log) {
      await db.voiceCallLog.update({
        where: { id: log.id },
        data: {
          status: "completed",
          transcript,
          summary,
          outcome,
          callSid: callSid || log.callSid,
        },
      })
    }
  }

  // Update lead status
  const newLeadStatus =
    outcome === "booked" ? "converted" : outcome === "follow_up" ? "contacted" : lead.leadStatus
  await db.lead.update({
    where: { id: lead.id },
    data: {
      leadStatus: newLeadStatus,
      appointmentStatus:
        outcome === "booked" ? "scheduled" : lead.appointmentStatus,
    },
  })

  // Create appointment if booked
  if (outcome === "booked" && appointmentDate && appointmentTime) {
    await db.appointment.create({
      data: {
        leadId: lead.id,
        lawyerName: lead.assignedLawyer,
        date: appointmentDate,
        time: appointmentTime,
        meetingType: meetingType || "phone",
        status: "scheduled",
      },
    })
  }

  return NextResponse.json({ ok: true })
}

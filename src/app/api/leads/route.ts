import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { consultationSchema } from "@/lib/consultation-schema"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { sendBookingEmails } from "@/lib/email"
import { getClientUser } from "@/lib/supabase/server"

export async function POST(req: NextRequest) {
  // Booking requires a signed-in client account.
  const user = await getClientUser()
  if (!user) {
    return NextResponse.json({ error: "Please sign in to book a consultation." }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = consultationSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 422 },
    )
  }
  const d = parsed.data

  if (!d.lawyerId) {
    return NextResponse.json({ error: "A lawyer must be selected" }, { status: 422 })
  }
  const lawyerName = d.lawyerName || lawyerProfile.LAWYER_NAME

  // Keep the client's profile fresh so future bookings prefill (service role).
  await db
    .from("Client")
    .upsert(
      { id: user.id, email: user.email, name: d.fullName, phone: d.phone, city: d.city, updatedAt: new Date().toISOString() },
      { onConflict: "id" }
    )
    .then(({ error }) => error && console.error("[leads-api] Client upsert:", error.message))

  const id = crypto.randomUUID()
  const leadId = crypto.randomUUID()
  const appointmentId = crypto.randomUUID()

  // 1. Save lead to Supabase
  const { data: lead, error: insertError } = await db
    .from("Lead")
    .insert({
      id,
      leadId,
      name: d.fullName,
      phone: d.phone,
      email: d.email,
      city: d.city,
      caseType: d.legalCategory,
      caseDescription: d.caseDescription,
      uploadedDocs: JSON.stringify(d.documents ?? []),
      voiceNote: d.voiceNoteName ?? null,
      leadStatus: "new",
      appointmentStatus: "pending",
      assignedLawyer: lawyerName,
      lawyerId: d.lawyerId,
      clientId: user.id,
      consultationType: d.consultationType,
      preferredDate: d.preferredDate ?? null,
      preferredTime: d.preferredTime ?? null,
    })
    .select()
    .single()

  if (insertError || !lead) {
    console.error("[leads-api] DB insert error:", insertError)
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 })
  }

  // Insert Appointment record in DB
  if (d.preferredDate && d.preferredTime) {
    const { error: appError } = await db
      .from("Appointment")
      .insert({
        id: appointmentId,
        appointmentId,
        leadId: lead.id,
        lawyerName: lawyerName,
        lawyerId: d.lawyerId,
        clientId: user.id,
        date: d.preferredDate,
        time: d.preferredTime,
        meetingType: d.consultationType,
        status: "scheduled",
      })
    if (appError) {
      console.error("[leads-api] DB Appointment insert error:", appError)
    } else {
      // Create Google Calendar event
      const { createCalendarEvent } = await import("@/lib/google-calendar")
      await createCalendarEvent({
        fullName: d.fullName,
        email: d.email,
        phone: d.phone,
        caseType: d.legalCategory,
        caseDescription: d.caseDescription,
        dateStr: d.preferredDate,
        timeStr: d.preferredTime,
        consultationType: d.consultationType,
      }).catch((e) => console.error("[leads-api] Google Calendar creation failed:", e))
    }
  }

  // 2. Send confirmation + notification emails (best-effort, non-fatal).
  //    Replaces the old n8n webhook. Emails go to the client (booking
  //    confirmation) and to the assigned lawyer (new-lead notification).
  await sendBookingEmails({
    lead,
    lawyerId: d.lawyerId,
    consultationType: d.consultationType,
    preferredDate: d.preferredDate,
    preferredTime: d.preferredTime,
  }).catch((e) => console.error("[email] Booking emails failed (non-fatal):", e))

  return NextResponse.json({
    ok: true,
    leadId: lead.leadId,
    leadStatus: lead.leadStatus,
    appointmentId: appointmentId,
    message:
      "Your consultation request has been received. A confirmation email is on its way, and you'll get a reminder before your appointment.",
  })
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Leads endpoint — POST to submit a consultation request.",
  })
}

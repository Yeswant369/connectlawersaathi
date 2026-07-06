import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * Webhook endpoint for receiving Vapi call results.
 * Saves transcript, summary, outcome, duration, and callId to VoiceCallLog after call completion.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    if (!body) {
      return NextResponse.json({ error: "Invalid body" }, { status: 400 })
    }

    const messageType = body.message?.type
    console.log(`[vapi-webhook] Received event type: ${messageType}`)

    // Only process end-of-call-report messages
    if (messageType !== "end-of-call-report") {
      return NextResponse.json({ ok: true, message: "Ignored event type" })
    }

    const call = body.message?.call
    if (!call) {
      return NextResponse.json({ error: "No call object in payload" }, { status: 400 })
    }

    const callSid = call.id
    const leadId = call.metadata?.leadId
    const transcript = call.transcript || call.artifact?.transcript || ""
    const summary = call.summary || call.artifact?.summary || ""
    const durationSec = Math.round(call.duration || 0)
    
    // Outcome could be inside structuredData or fallback
    const outcome = call.analysis?.structuredData?.outcome || ""

    console.log(`[vapi-webhook] Call ended: ${callSid} for Lead: ${leadId}. Duration: ${durationSec}s. Outcome: ${outcome}`)

    // Find the latest appointment for this lead to link them together
    let appointmentId: string | null = null
    let userName: string | null = null
    let phoneNumber: string | null = null

    if (leadId) {
      // Find by either leadId or internal lead.id
      const { data: lead } = await db
        .from("Lead")
        .select("id, name, phone")
        .or(`id.eq.${leadId},leadId.eq.${leadId}`)
        .maybeSingle()

      if (lead) {
        userName = lead.name
        phoneNumber = lead.phone

        const { data: appointment } = await db
          .from("Appointment")
          .select("appointmentId")
          .eq("leadId", lead.id)
          .order("createdAt", { ascending: false })
          .limit(1)
          .maybeSingle()

        if (appointment) {
          appointmentId = appointment.appointmentId
        }
      }
    }

    // Save Vapi results to VoiceCallLog table
    const { error: insertError } = await db.from("VoiceCallLog").insert({
      id: crypto.randomUUID(),
      leadId: leadId || null,
      appointmentId,
      userName,
      phoneNumber,
      callSid,
      provider: "vapi",
      status: "completed",
      durationSec,
      transcript,
      summary,
      outcome: outcome || null,
    })

    if (insertError) {
      console.error("[vapi-webhook] DB insert error:", insertError)
      return NextResponse.json({ error: "Failed to log voice call" }, { status: 500 })
    }

    return NextResponse.json({ ok: true, callSid, appointmentId })
  } catch (err: any) {
    console.error("[vapi-webhook] Error processing webhook:", err)
    return NextResponse.json({ error: err.message || "Webhook error" }, { status: 500 })
  }
}

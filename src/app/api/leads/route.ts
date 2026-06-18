import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { consultationSchema } from "@/lib/consultation-schema"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { pushLeadToAirtable } from "@/lib/airtable"
import { triggerVoiceCall } from "@/lib/voice-agent"

export async function POST(req: NextRequest) {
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

  // 1. Save lead
  const lead = await db.lead.create({
    data: {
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
      assignedLawyer: lawyerProfile.LAWYER_NAME,
    },
  })

  // 2. Fire webhook (fire-and-forget; n8n / Zapier / custom)
  const webhookUrl = process.env.LEAD_WEBHOOK_URL
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "lead.created",
        leadId: lead.leadId,
        data: {
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          city: lead.city,
          caseType: lead.caseType,
          caseDescription: lead.caseDescription,
          consultationType: d.consultationType,
          preferredDate: d.preferredDate,
          preferredTime: d.preferredTime,
        },
      }),
    }).catch((e) => console.error("[webhook]", e))
  }

  // 3. Push to Airtable
  await pushLeadToAirtable({
    "Lead ID": lead.leadId,
    Name: lead.name,
    Phone: lead.phone,
    Email: lead.email,
    City: lead.city,
    "Case Type": lead.caseType,
    "Case Description": lead.caseDescription,
    "Uploaded Documents": lead.uploadedDocs ?? "[]",
    "Voice Note": lead.voiceNote ?? "",
    "Lead Status": lead.leadStatus,
    "Appointment Status": lead.appointmentStatus ?? "pending",
    "Created At": lead.createdAt.toISOString(),
    "Assigned Lawyer": lead.assignedLawyer,
  })

  // 4. Lawyer notification email (simulated — wire SMTP/SendGrid in prod)
  console.log(
    `[email] To: ${lawyerProfile.EMAIL} | Subject: New lead ${lead.name} (${lead.caseType})`,
  )

  // 5. Trigger AI voice agent
  const voice = await triggerVoiceCall({
    leadId: lead.id,
    phone: lead.phone,
    name: lead.name,
    city: lead.city,
    caseType: lead.caseType,
    caseDescription: lead.caseDescription,
  })

  return NextResponse.json({
    ok: true,
    leadId: lead.leadId,
    leadStatus: lead.leadStatus,
    voiceCall: voice.simulated
      ? "simulated"
      : voice.ok
        ? "initiated"
        : "failed",
    message:
      "Your request is in. Nyaya, our AI assistant, will call you shortly to confirm your slot.",
  })
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    message: "Leads endpoint — POST to submit a consultation request.",
  })
}

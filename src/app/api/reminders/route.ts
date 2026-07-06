import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sendReminderEmail, sendLawyerReminderEmail } from "@/lib/email"

/**
 * GET/POST /api/reminders — sends a reminder email to every client who has an
 * appointment TOMORROW (status not cancelled). Designed to be hit once a day by
 * a scheduler:
 *   - Vercel Cron (add to vercel.json: { "crons": [{ "path": "/api/reminders", "schedule": "0 9 * * *" }] })
 *   - or Supabase pg_cron / any external cron.
 *
 * Protect it with CRON_SECRET: the caller must send
 *   Authorization: Bearer <CRON_SECRET>
 * (Vercel Cron automatically sends this when CRON_SECRET is set as an env var.)
 */
export async function GET(req: NextRequest) {
  return run(req)
}
export async function POST(req: NextRequest) {
  return run(req)
}

async function run(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const auth = req.headers.get("authorization")
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  // Tomorrow in dd/MM/yyyy (matches how dates are stored).
  const t = new Date()
  t.setDate(t.getDate() + 1)
  const dd = String(t.getDate()).padStart(2, "0")
  const mm = String(t.getMonth() + 1).padStart(2, "0")
  const tomorrow = `${dd}/${mm}/${t.getFullYear()}`

  const { data, error } = await db
    .from("Appointment")
    .select(
      `time, date, meetingType, status, lawyerName,
       lead:Lead!Appointment_leadId_fkey ( name, email, phone, caseType ),
       lawyer:Lawyer!Appointment_lawyerId_fkey ( name, email )`
    )
    .eq("date", tomorrow)
    .neq("status", "cancelled")

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let clientSent = 0
  let lawyerSent = 0
  let skipped = 0
  for (const a of (data ?? []) as Array<Record<string, any>>) {
    const lead = Array.isArray(a.lead) ? a.lead[0] : a.lead
    const lawyer = Array.isArray(a.lawyer) ? a.lawyer[0] : a.lawyer

    // → Reminder to the client
    if (lead?.email) {
      const res = await sendReminderEmail({
        to: lead.email,
        clientName: lead.name ?? "there",
        lawyerName: lawyer?.name ?? a.lawyerName ?? "your advocate",
        date: a.date,
        time: a.time,
        meetingType: a.meetingType,
      })
      if (res.ok) clientSent++
      else skipped++
    }

    // → Reminder to the lawyer about the hearing/consultation
    if (lawyer?.email) {
      const res = await sendLawyerReminderEmail({
        to: lawyer.email,
        lawyerName: lawyer.name ?? a.lawyerName ?? "Advocate",
        clientName: lead?.name ?? "Client",
        clientPhone: lead?.phone ?? "",
        caseType: lead?.caseType ?? "Consultation",
        date: a.date,
        time: a.time,
        meetingType: a.meetingType,
      })
      if (res.ok) lawyerSent++
      else skipped++
    }
  }

  return NextResponse.json({
    ok: true,
    date: tomorrow,
    appointments: (data ?? []).length,
    clientSent,
    lawyerSent,
    skipped,
  })
}

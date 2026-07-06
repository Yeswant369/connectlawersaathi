import { db } from "@/lib/db"

/**
 * Transactional email for the intake platform. Replaces the old n8n webhook.
 *
 * Supabase itself only sends *auth* emails (signup / reset) via its configured
 * SMTP — it has no API for arbitrary transactional mail. The Supabase-recommended
 * way to send app emails is its partner Resend. This module uses Resend's REST
 * API (no extra npm dependency) when RESEND_API_KEY is set, and otherwise logs
 * and no-ops so a missing key never breaks a booking.
 *
 * Required env (set in Vercel):
 *   RESEND_API_KEY   — from resend.com
 *   EMAIL_FROM       — a verified sender, e.g. "Legal OS <bookings@yourdomain.com>"
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails"

export async function sendEmail(opts: {
  to: string
  subject: string
  html: string
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM || "Legal OS <onboarding@resend.dev>"

  if (!apiKey) {
    console.log(`[email] (no RESEND_API_KEY — skipped) → ${opts.to}: ${opts.subject}`)
    return { ok: false, skipped: true }
  }
  if (!opts.to) return { ok: false, error: "missing recipient" }

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html }),
    })
    if (!res.ok) {
      const body = await res.text()
      console.error(`[email] Resend error ${res.status}: ${body}`)
      return { ok: false, error: `Resend ${res.status}` }
    }
    return { ok: true }
  } catch (e: any) {
    console.error("[email] send failed:", e)
    return { ok: false, error: e?.message || String(e) }
  }
}

function shell(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#faf8f4;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a">
    <div style="max-width:520px;margin:0 auto;padding:32px 24px">
      <div style="background:#fff;border:1px solid #ece5d8;border-radius:16px;padding:28px">
        <h1 style="font-size:20px;margin:0 0 16px;color:#111">${title}</h1>
        ${body}
      </div>
      <p style="text-align:center;color:#9a9384;font-size:12px;margin-top:20px">Sent by Legal OS · Please do not reply to this email.</p>
    </div></body></html>`
}

interface LeadLike {
  name: string
  email: string
  phone: string
  caseType: string
  assignedLawyer: string
}

/** Booking confirmation to the client + new-lead notification to the lawyer. */
export async function sendBookingEmails(args: {
  lead: LeadLike
  lawyerId: string
  consultationType: string
  preferredDate?: string | null
  preferredTime?: string | null
}) {
  const { lead, lawyerId } = args
  const typeLabel =
    ({ phone: "Phone Call", video: "Video Call", office: "Office Visit" } as Record<string, string>)[
      args.consultationType
    ] || args.consultationType
  const when =
    args.preferredDate && args.preferredTime
      ? `${args.preferredDate} at ${args.preferredTime}`
      : "a time we'll confirm shortly"

  // Look up the lawyer's email for the notification.
  const { data: lawyer } = await db
    .from("Lawyer")
    .select("email, name")
    .eq("id", lawyerId)
    .maybeSingle()

  const tasks: Promise<unknown>[] = []

  // → Client confirmation
  if (lead.email) {
    tasks.push(
      sendEmail({
        to: lead.email,
        subject: `Consultation request received — ${lead.assignedLawyer}`,
        html: shell("Your consultation request is in ✓", `
          <p style="font-size:14px;line-height:1.6;color:#444">Hi ${escapeHtml(lead.name)},</p>
          <p style="font-size:14px;line-height:1.6;color:#444">We've received your request for a <b>${escapeHtml(typeLabel)}</b> consultation with <b>${escapeHtml(lead.assignedLawyer)}</b> regarding <b>${escapeHtml(lead.caseType)}</b>.</p>
          <p style="font-size:14px;line-height:1.6;color:#444"><b>Requested slot:</b> ${escapeHtml(when)}</p>
          <p style="font-size:14px;line-height:1.6;color:#444">You'll receive a reminder before your appointment. If anything changes, we'll be in touch.</p>
        `),
      })
    )
  }

  // → Lawyer notification
  if (lawyer?.email) {
    tasks.push(
      sendEmail({
        to: lawyer.email,
        subject: `New lead — ${lead.name} (${lead.caseType})`,
        html: shell("New consultation request", `
          <p style="font-size:14px;line-height:1.6;color:#444"><b>${escapeHtml(lead.name)}</b> requested a <b>${escapeHtml(typeLabel)}</b> consultation.</p>
          <table style="font-size:14px;color:#444;line-height:1.8">
            <tr><td style="color:#9a9384;padding-right:12px">Case type</td><td>${escapeHtml(lead.caseType)}</td></tr>
            <tr><td style="color:#9a9384;padding-right:12px">Requested</td><td>${escapeHtml(when)}</td></tr>
            <tr><td style="color:#9a9384;padding-right:12px">Phone</td><td>${escapeHtml(lead.phone)}</td></tr>
            <tr><td style="color:#9a9384;padding-right:12px">Email</td><td>${escapeHtml(lead.email)}</td></tr>
          </table>
          <p style="font-size:13px;color:#9a9384;margin-top:16px">Open your dashboard to review the case details, voice note and documents.</p>
        `),
      })
    )
  }

  await Promise.allSettled(tasks)
}

/** Pre-appointment reminder to a client. */
export async function sendReminderEmail(args: {
  to: string
  clientName: string
  lawyerName: string
  date: string
  time: string
  meetingType: string
}) {
  const typeLabel =
    ({ phone: "Phone Call", video: "Video Call", office: "Office Visit" } as Record<string, string>)[
      args.meetingType
    ] || args.meetingType
  return sendEmail({
    to: args.to,
    subject: `Reminder: your consultation with ${args.lawyerName}`,
    html: shell("Upcoming consultation reminder", `
      <p style="font-size:14px;line-height:1.6;color:#444">Hi ${escapeHtml(args.clientName)},</p>
      <p style="font-size:14px;line-height:1.6;color:#444">This is a reminder of your <b>${escapeHtml(typeLabel)}</b> consultation with <b>${escapeHtml(args.lawyerName)}</b>.</p>
      <p style="font-size:16px;line-height:1.6;color:#111"><b>${escapeHtml(args.date)} at ${escapeHtml(args.time)}</b></p>
    `),
  })
}

/** Pre-appointment reminder to the LAWYER (a day before the hearing/consult). */
export async function sendLawyerReminderEmail(args: {
  to: string
  lawyerName: string
  clientName: string
  clientPhone: string
  caseType: string
  date: string
  time: string
  meetingType: string
}) {
  const typeLabel =
    ({ phone: "Phone Call", video: "Video Call", office: "Office Visit" } as Record<string, string>)[
      args.meetingType
    ] || args.meetingType
  return sendEmail({
    to: args.to,
    subject: `Reminder: ${args.clientName} — ${args.caseType} tomorrow at ${args.time}`,
    html: shell("You have a consultation tomorrow", `
      <p style="font-size:14px;line-height:1.6;color:#444">Hi ${escapeHtml(args.lawyerName)},</p>
      <p style="font-size:14px;line-height:1.6;color:#444">This is a reminder that you have a scheduled ${escapeHtml(typeLabel)} tomorrow.</p>
      <p style="font-size:16px;line-height:1.6;color:#111"><b>${escapeHtml(args.date)} at ${escapeHtml(args.time)}</b></p>
      <table style="font-size:14px;color:#444;line-height:1.8;margin-top:8px">
        <tr><td style="color:#9a9384;padding-right:12px">Client</td><td>${escapeHtml(args.clientName)}</td></tr>
        <tr><td style="color:#9a9384;padding-right:12px">Case type</td><td>${escapeHtml(args.caseType)}</td></tr>
        <tr><td style="color:#9a9384;padding-right:12px">Phone</td><td>${escapeHtml(args.clientPhone)}</td></tr>
      </table>
      <p style="font-size:13px;color:#9a9384;margin-top:16px">Open your dashboard to review the case details, voice note and documents before the meeting.</p>
    `),
  })
}

function escapeHtml(s: string): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

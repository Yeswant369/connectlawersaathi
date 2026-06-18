/**
 * Airtable integration hooks.
 * In production, set AIRTABLE_API_KEY and AIRTABLE_BASE_ID env vars.
 * If unset, calls degrade to no-op + log (so the site still works
 * in preview / staging).
 */

const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY
const AIRTABLE_ENDPOINT = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`

export interface LeadRow {
  "Lead ID": string
  Name: string
  Phone: string
  Email: string
  City: string
  "Case Type": string
  "Case Description": string
  "Uploaded Documents": string
  "Voice Note": string
  "Lead Status": string
  "Appointment Status": string
  "Created At": string
  "Assigned Lawyer": string
}

export interface AppointmentRow {
  "Appointment ID": string
  "Lead ID": string
  "Lawyer Name": string
  Date: string
  Time: string
  "Meeting Type": string
  Status: string
}

async function airtableFetch(
  table: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!AIRTABLE_BASE_ID || !AIRTABLE_API_KEY) {
    console.warn(
      `[airtable] ${table}: env not set, skipping (preview mode)`,
    )
    return { ok: true }
  }
  try {
    const res = await fetch(`${AIRTABLE_ENDPOINT}/${table}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${AIRTABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ records: [{ fields: body }] }),
    })
    if (!res.ok) {
      const txt = await res.text()
      return { ok: false, error: txt }
    }
    const json = await res.json()
    return { ok: true, id: json.records?.[0]?.id }
  } catch (e) {
    return { ok: false, error: String(e) }
  }
}

export async function pushLeadToAirtable(
  row: LeadRow,
): Promise<{ ok: boolean; id?: string }> {
  return airtableFetch("Leads", row)
}

export async function pushAppointmentToAirtable(
  row: AppointmentRow,
): Promise<{ ok: boolean; id?: string }> {
  return airtableFetch("Appointments", row)
}

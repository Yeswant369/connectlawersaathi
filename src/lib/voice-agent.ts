/**
 * Voice Agent Integration — Vapi / Retell / Bland / ElevenLabs.
 * Provider is selected via VOICE_AGENT_PROVIDER env var
 * (defaults to "vapi"). When API keys are not configured,
 * the trigger degrades to a logged simulation so the demo
 * still works end-to-end.
 */

import { db } from "@/lib/db"
import { lawyerProfile } from "@/lib/lawyer-profile"

export type VoiceProvider =
  | "vapi"
  | "retell"
  | "bland"
  | "elevenlabs"

const PROVIDER = (process.env.VOICE_AGENT_PROVIDER ||
  "vapi") as VoiceProvider

const PROVIDER_CONFIG: Record<
  VoiceProvider,
  { apiKey: string; endpoint: string }
> = {
  vapi: {
    apiKey: process.env.VAPI_API_KEY || "",
    endpoint: "https://api.vapi.ai/call",
  },
  retell: {
    apiKey: process.env.RETELL_API_KEY || "",
    endpoint: "https://api.retellai.com/v2/create-call",
  },
  bland: {
    apiKey: process.env.BLAND_API_KEY || "",
    endpoint: "https://api.bland.ai/v1/calls",
  },
  elevenlabs: {
    apiKey: process.env.ELEVENLABS_API_KEY || "",
    endpoint: "https://api.elevenlabs.io/v1/convai/conversations",
  },
}

export function buildAgentPrompt(lead: {
  name: string
  phone: string
  caseType: string
  caseDescription: string
  city: string
}): string {
  return `You are ${lawyerProfile.VOICE_AGENT.name}, the AI legal assistant to ${lawyerProfile.LAWYER_NAME} of ${lawyerProfile.LAW_FIRM_NAME}, based in ${lawyerProfile.CITY}.

Your task: call the lead, collect any missing information, confirm the legal category, check consultation availability, book an appointment, send confirmation, and update the case management system.

Lead context:
- Name: ${lead.name}
- Phone: ${lead.phone}
- City: ${lead.city}
- Stated case type: ${lead.caseType}
- Case description: ${lead.caseDescription}

Languages you may use: ${lawyerProfile.LANGUAGES.join(", ")}.
Be concise, warm, and professional. Do not give legal advice — your job is intake, scheduling and confirmation only.

Steps:
1. Introduce yourself as assistant to ${lawyerProfile.LAWYER_NAME}.
2. Confirm the lead's name and verify you're speaking with them.
3. Confirm the legal category (Property / Tenancy / NI Act / Consumer / Family / Service).
4. Ask 2–3 clarifying questions to capture missing details.
5. Offer consultation slots (next 2 business days, 9 AM–6 PM IST).
6. Confirm the slot, meeting type (phone / video / office).
7. Read back the appointment details.
8. End with: "You'll receive a confirmation SMS and email shortly. Thank you for trusting ${lawyerProfile.LAWYER_NAME}."

After the call, POST the structured booking to /api/voice-agent/result.`
}

export async function triggerVoiceCall(opts: {
  leadId: string
  phone: string
  name: string
  city: string
  caseType: string
  caseDescription: string
}): Promise<{ ok: boolean; callSid?: string; simulated?: boolean }> {
  // Always log to DB
  const log = await db.voiceCallLog.create({
    data: {
      leadId: opts.leadId,
      provider: PROVIDER,
      status: "initiated",
    },
  })

  const cfg = PROVIDER_CONFIG[PROVIDER]
  if (!cfg.apiKey) {
    // Simulated mode — preview / staging
    console.log(
      `[voice-agent:${PROVIDER}] SIMULATED call to ${opts.phone} for ${opts.name}`,
    )
    await db.voiceCallLog.update({
      where: { id: log.id },
      data: {
        status: "completed",
        durationSec: 180,
        transcript: `[simulated] Agent ${lawyerProfile.VOICE_AGENT.name} called ${opts.name}, confirmed ${opts.caseType} case, offered slots, booked consultation.`,
        summary: `Simulated intake call for ${opts.name} (${opts.caseType}).`,
        outcome: "booked",
      },
    })
    return { ok: true, simulated: true, callSid: `sim-${log.id}` }
  }

  try {
    const body =
      PROVIDER === "vapi"
        ? {
            assistant: {
              name: lawyerProfile.VOICE_AGENT.name,
              model: { provider: "openai", model: "gpt-4o" },
              voice: { provider: "11labs", voiceId: "rachel" },
              firstMessage: `Hello ${opts.name}, this is ${lawyerProfile.VOICE_AGENT.name}, calling on behalf of ${lawyerProfile.LAWYER_NAME}.`,
            },
            customer: { number: opts.phone },
            metadata: { leadId: opts.leadId },
          }
        : {
            from: "+15550000000",
            to: opts.phone,
            prompt: buildAgentPrompt(opts),
            metadata: { leadId: opts.leadId },
          }

    const res = await fetch(cfg.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      await db.voiceCallLog.update({
        where: { id: log.id },
        data: { status: "failed" },
      })
      return { ok: false }
    }

    const json = await res.json()
    const callSid =
      json.id || json.call_id || json.callSid || `real-${log.id}`

    await db.voiceCallLog.update({
      where: { id: log.id },
      data: { status: "answered", callSid },
    })
    return { ok: true, callSid }
  } catch (e) {
    console.error("[voice-agent] error:", e)
    return { ok: false }
  }
}

import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { checkAuth, unauthorized } from "@/lib/auth"

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [total, newToday, contacted, converted, todaysAppointments, callLogs] =
    await Promise.all([
      db.lead.count(),
      db.lead.count({ where: { createdAt: { gte: today, lt: tomorrow } } }),
      db.lead.count({ where: { leadStatus: "contacted" } }),
      db.lead.count({ where: { leadStatus: "converted" } }),
      db.appointment.findMany({
        where: { date: today.toISOString().slice(0, 10) },
        include: { lead: true },
        orderBy: { time: "asc" },
      }),
      db.voiceCallLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ])

  return NextResponse.json({
    ok: true,
    stats: {
      totalLeads: total,
      newToday,
      contacted,
      converted,
      todaysAppointments: todaysAppointments.length,
    },
    todaysAppointments: todaysAppointments.map((a) => ({
      id: a.appointmentId,
      leadName: a.lead?.name ?? "Unknown",
      time: a.time,
      meetingType: a.meetingType,
      status: a.status,
    })),
    recentCalls: callLogs.map((c) => ({
      id: c.id,
      leadId: c.leadId,
      provider: c.provider,
      status: c.status,
      durationSec: c.durationSec,
      outcome: c.outcome,
      createdAt: c.createdAt.toISOString(),
    })),
  })
}

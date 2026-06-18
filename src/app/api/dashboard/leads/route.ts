import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { checkAuth, unauthorized } from "@/lib/auth"

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()

  const url = new URL(req.url)
  const status = url.searchParams.get("status")

  const leads = await db.lead.findMany({
    where: status ? { leadStatus: status } : undefined,
    include: { appointments: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return NextResponse.json({
    ok: true,
    leads: leads.map((l) => ({
      id: l.leadId,
      dbId: l.id,
      name: l.name,
      phone: l.phone,
      email: l.email,
      city: l.city,
      caseType: l.caseType,
      caseDescription: l.caseDescription,
      leadStatus: l.leadStatus,
      appointmentStatus: l.appointmentStatus,
      assignedLawyer: l.assignedLawyer,
      createdAt: l.createdAt.toISOString(),
      appointments: l.appointments.map((a) => ({
        id: a.appointmentId,
        date: a.date,
        time: a.time,
        meetingType: a.meetingType,
        status: a.status,
      })),
    })),
  })
}

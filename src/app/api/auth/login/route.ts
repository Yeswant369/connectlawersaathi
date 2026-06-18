import { NextRequest, NextResponse } from "next/server"
import { DEMO_CREDS, makeSession } from "@/lib/auth"
import { lawyerProfile } from "@/lib/lawyer-profile"

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()
  if (
    email?.toLowerCase() === DEMO_CREDS.email &&
    password === DEMO_CREDS.password
  ) {
    const session = makeSession(email)
    return NextResponse.json({
      ok: true,
      session,
      lawyer: lawyerProfile.LAWYER_NAME,
      email,
    })
  }
  return NextResponse.json(
    { ok: false, error: "Invalid credentials" },
    { status: 401 },
  )
}

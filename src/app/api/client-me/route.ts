import { NextResponse } from "next/server"
import { createClient, getClientUser } from "@/lib/supabase/server"

/** GET /api/client-me — the logged-in client's profile (for form prefill). */
export async function GET() {
  const user = await getClientUser()
  if (!user) return NextResponse.json({ user: null, profile: null })

  const supabase = await createClient()
  const { data: profile } = await supabase
    .from("Client")
    .select("id, email, name, phone, city")
    .eq("id", user.id)
    .maybeSingle()

  return NextResponse.json({
    user: { id: user.id, email: user.email },
    profile: profile ?? { id: user.id, email: user.email, name: "", phone: "", city: "" },
  })
}

import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  const { data, error } = await db
    .from("Lawyer")
    .select('id, name, firm, title, city, specialization, "practiceAreas", "portraitUrl"')
    .eq("isPublished", true)
    .order("name", { ascending: true })

  if (error) {
    console.error("[lawyers-api] Supabase query error:", error)
    return NextResponse.json({ error: "Failed to load lawyers" }, { status: 500 })
  }

  return NextResponse.json({ lawyers: data ?? [] })
}

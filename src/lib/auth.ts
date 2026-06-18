import { NextRequest, NextResponse } from "next/server"

// Demo credentials — in production these come from Supabase Auth + RBAC
const DEMO_EMAIL = "advocate@pavani-legal.in"
const DEMO_PASSWORD = "pavani2025"

export const DEMO_CREDS = { email: DEMO_EMAIL, password: DEMO_PASSWORD }

export function checkAuth(req: NextRequest) {
  const auth = req.headers.get("authorization")
  if (!auth || !auth.startsWith("Bearer ")) return false
  const token = auth.slice(7)
  // Demo token — replace with Supabase JWT verification in production
  return token.startsWith("demo-session-")
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export function makeSession(email: string) {
  return `demo-session-${Buffer.from(email).toString("base64")}-${Date.now()}`
}

/** Simple bcrypt-like hash for demo. Use bcrypt in production. */
export function hashPassword(p: string) {
  return `h$${Buffer.from(p).reverse().toString("base64")}`
}

export function verifyPassword(p: string, hash: string) {
  return hashPassword(p) === hash
}

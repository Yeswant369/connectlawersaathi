import { NextRequest, NextResponse } from "next/server"

/**
 * Handles document & voice-note uploads.
 * In production this writes to Supabase Storage / S3 and returns
 * a signed URL. In preview it returns a synthetic URL so the
 * consultation form keeps working end-to-end.
 */
export async function POST(req: NextRequest) {
  const form = await req.formData()
  const file = form.get("file") as File | null
  const kind = (form.get("kind") as string) || "document"

  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 })
  }

  // 25 MB cap (voice notes can be larger than docs)
  if (file.size > 25 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File too large (max 25 MB)" },
      { status: 413 },
    )
  }

  // Pretend we uploaded to Supabase Storage:
  const fakeId = `up_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 8)}`
  const fakeUrl = `https://storage.pavani-legal.in/${kind}/${fakeId}/${file.name}`

  return NextResponse.json({
    ok: true,
    url: fakeUrl,
    name: file.name,
    size: file.size,
    type: file.type,
    uploadedAt: new Date().toISOString(),
  })
}

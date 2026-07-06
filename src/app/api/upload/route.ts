import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

async function ensureBucket(bucketName: string) {
  try {
    const { data: bucket, error: getError } = await db.storage.getBucket(bucketName)
    if (getError || !bucket) {
      const { error: createError } = await db.storage.createBucket(bucketName, {
        public: true,
        fileSizeLimit: 25 * 1024 * 1024
      })
      if (createError) {
        console.error(`Error creating bucket ${bucketName}:`, createError)
      }
    }
  } catch (err) {
    console.error(`Error ensuring bucket ${bucketName}:`, err)
  }
}

/**
 * Handles document & voice-note uploads to Supabase Storage.
 */
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // 25 MB cap
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large (max 25 MB)" },
        { status: 413 },
      )
    }

    const mimeType = file.type.toLowerCase()
    const extension = file.name.split('.').pop()?.toLowerCase() || ""

    let bucket = "documents"
    if (mimeType.startsWith("image/") || ["jpg", "jpeg", "png", "webp"].includes(extension)) {
      bucket = "images"
    } else if (
      mimeType.startsWith("audio/") ||
      mimeType.startsWith("video/webm") ||
      ["webm", "mp3", "wav"].includes(extension)
    ) {
      bucket = "voice-records"
    }

    // Ensure the destination bucket exists
    await ensureBucket(bucket)

    // Sanitize filename to avoid invalid characters like colons, spaces, etc.
    const fileExt = file.name.split(".").pop() || ""
    const baseName = file.name.substring(0, file.name.lastIndexOf(".")) || file.name
    const sanitizedBase = baseName
      .replace(/[^a-zA-Z0-9-_]/g, "_") // Replace non-alphanumeric characters with underscore
      .replace(/_+/g, "_")             // Compress consecutive underscores
    const sanitizedName = `${sanitizedBase}.${fileExt}`

    // Generate unique name
    const uniqueName = `${Date.now()}-${sanitizedName}`

    // Upload to Supabase Storage
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const { error: uploadError } = await db.storage
      .from(bucket)
      .upload(uniqueName, buffer, {
        contentType: file.type,
        duplex: "half",
      })

    if (uploadError) {
      console.error("Storage upload error:", uploadError)
      return NextResponse.json({ error: `Storage upload error: ${uploadError.message || JSON.stringify(uploadError)}` }, { status: 500 })
    }

    // Get public URL
    const { data: publicUrlData } = db.storage.from(bucket).getPublicUrl(uniqueName)
    const publicUrl = publicUrlData.publicUrl

    return NextResponse.json({
      ok: true,
      url: publicUrl,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    })
  } catch (err: any) {
    console.error("Upload handler error:", err)
    return NextResponse.json({ error: err.message || "Upload handler error" }, { status: 500 })
  }
}


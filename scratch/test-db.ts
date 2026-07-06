import { createClient } from "@supabase/supabase-js"
import * as dotenv from "dotenv"
dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

const db = createClient(supabaseUrl, supabaseKey)

async function run() {
  const id = crypto.randomUUID()
  const leadId = crypto.randomUUID()
  const { data, error } = await db
    .from("Lead")
    .insert({
      id,
      leadId,
      name: "Test Name",
      phone: "1234567890",
      email: "test@example.com",
      city: "Test City",
      caseType: "Test Case",
      caseDescription: "Test Description",
      uploadedDocs: "[]",
      voiceNote: null,
      leadStatus: "new",
      appointmentStatus: "pending",
      assignedLawyer: "Test Lawyer",
      preferredDate: "2026-06-30",
      preferredTime: "10:00",
    })
    .select()

  console.log("Error:", error)
  console.log("Data:", data)
}

run()

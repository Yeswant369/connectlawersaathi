import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "../.env");

// Parse .env manually
const envContent = fs.readFileSync(envPath, "utf-8");
const env = {};
envContent.split("\n").forEach((line) => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    const key = match[1];
    let value = match[2] || "";
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.substring(1, value.length - 1);
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = value.substring(1, value.length - 1);
    }
    env[key] = value.trim();
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseKey) {
  console.error("Supabase URL or Key not found in .env file.");
  process.exit(1);
}

const db = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Resetting database appointments...");
  // Delete all appointments
  const { error: appError } = await db.from("Appointment").delete().neq("id", "");
  if (appError) {
    console.error("Error deleting appointments:", appError);
  } else {
    console.log("Successfully deleted all appointments from database.");
  }

  // Delete all leads
  console.log("Resetting database leads...");
  const { error: leadError } = await db.from("Lead").delete().neq("id", "");
  if (leadError) {
    console.error("Error deleting leads:", leadError);
  } else {
    console.log("Successfully deleted all leads from database.");
  }
  
  console.log("Reset completed.");
}

run();

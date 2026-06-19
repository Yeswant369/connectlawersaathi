import { z } from "zod"

export const consultationSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  phone: z
    .string()
    .min(10, "Enter a valid 10-digit phone number")
    .regex(/^[+\d\s-]+$/, "Phone contains invalid characters"),
  email: z.string().email("Enter a valid email"),
  city: z.string().min(2, "Enter your city"),
  legalCategory: z.string().min(1, "Select a legal category"),
  caseDescription: z
    .string()
    .min(20, "Please describe your case in at least 20 characters"),
  consultationType: z.enum(["phone", "video", "office"]),
  preferredDate: z.string().optional().nullable(),
  preferredTime: z.string().optional().nullable(),
  voiceNoteName: z
    .string()
    .min(1, "Please record a voice note describing your case"),
  documents: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
      }),
    )
    .min(1, "Please upload at least one PDF document"),
})

export type ConsultationInput = z.infer<typeof consultationSchema>

export const legalCategories = [
  "Property Disputes",
  "Tenancy & Lease Matters",
  "Cheque Bounce & NI Act",
  "Consumer Disputes",
  "Family Law",
  "Service & Academic Issues",
  "Other",
] as const

export const consultationTypes = [
  { value: "phone", label: "Phone Call", icon: "Phone" },
  { value: "video", label: "Video Call", icon: "Video" },
  { value: "office", label: "Office Visit", icon: "MapPin" },
] as const

export const timeSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
] as const

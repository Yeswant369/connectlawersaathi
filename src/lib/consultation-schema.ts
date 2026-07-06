import { z } from "zod"

export const consultationSchema = z.object({
  lawyerId: z.string().uuid("Please select a lawyer"),
  lawyerName: z.string().optional(),
  fullName: z.string().min(2, "Please enter your full name"),
  phone: z
    .string()
    .refine(
      (val) => /^[6-9]\d{9}$/.test(val) || /^\+91\s?[6-9]\d{9}$/.test(val),
      "Please enter a valid 10-digit Indian mobile number"
    ),
  email: z.string().email("Enter a valid email"),
  city: z.string().min(2, "Enter your city"),
  legalCategory: z.string().min(1, "Select a legal category"),
  caseDescription: z
    .string()
    .min(20, "Please describe your case in at least 20 characters"),
  consultationType: z.enum(["phone", "video", "office"]),
  preferredDate: z.string().min(1, "Please select a preferred date"),
  preferredTime: z.string().min(1, "Please select a preferred time"),
  voiceNoteName: z
    .string()
    .min(1, "Please record a voice note describing your case"),
  documents: z
    .array(
      z.object({
        name: z.string(),
        size: z.number(),
        type: z.string(),
        url: z.string().optional(),
        file_name: z.string().optional(),
        file_url: z.string().optional(),
        file_type: z.string().optional(),
        created_at: z.string().optional(),
      }),
    )
    .min(1, "Please upload at least one document"),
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

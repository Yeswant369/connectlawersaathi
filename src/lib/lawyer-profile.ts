/**
 * Platform Profile — Single Source of Truth
 * -------------------------------------------------------------
 * Site-level branding for the client intake + booking platform.
 * Per-lawyer information (name, credentials, availability, fees)
 * now lives in the lawyer directory and the booking form — it is
 * NOT hardcoded here. Keep this file free of any single advocate's
 * personal details.
 */

export const lawyerProfile = {
  // ── Identity (platform-level brand) ────────────────────────
  LAWYER_NAME: "Legal OS",
  LAW_FIRM_NAME: "Legal OS",
  TAGLINE:
    "Verified advocates. Multilingual counsel. Book with confidence.",
  PROFILE_IMAGE: "",
  LOGO: "",

  // ── Contact (platform-level — left blank; per-lawyer contact
  //    lives in the directory) ──────────────────────────────
  PHONE: "",
  WHATSAPP: "",
  EMAIL: "",
  OFFICE_ADDRESS: "",
  GOOGLE_MAPS_LINK: "",
  CITY: "India",

  // ── Supported languages (platform-wide) ────────────────────
  LANGUAGES: ["Telugu", "English", "Hindi", "Tamil"],

  // ── Practice Areas (dynamic — drives the Practice Areas grid) ─
  PRACTICE_AREAS: [
    {
      key: "property",
      title: "Property Disputes",
      blurb:
        "Title disputes, boundary conflicts, encroachment, partition suits and injunctions — handled with rigorous documentation and aggressive representation.",
      icon: "Building2",
      highlights: ["Title verification", "Partition suits", "Injunctions"],
    },
    {
      key: "tenancy",
      title: "Tenancy & Lease Matters",
      blurb:
        "Drafting and enforcement of rental, lease and licence agreements, eviction proceedings, deposit disputes and rent control litigation.",
      icon: "KeyRound",
      highlights: ["Agreement drafting", "Eviction suits", "Rent control"],
    },
    {
      key: "ni-act",
      title: "Cheque Bounce & NI Act",
      blurb:
        "Section 138 prosecution and defence, notice drafting, negotiation strategy and end-to-end trial representation under the Negotiable Instruments Act.",
      icon: "ReceiptText",
      highlights: ["Sec 138 cases", "Legal notices", "Trial defence"],
    },
    {
      key: "consumer",
      title: "Consumer Disputes",
      blurb:
        "Consumer forum representation for defective goods, deficient services, unfair trade practice and recovery of damages with cost compensation.",
      icon: "ShieldCheck",
      highlights: ["Forum filing", "Deficiency claims", "Compensation"],
    },
    {
      key: "family",
      title: "Family Law",
      blurb:
        "Divorce, maintenance, child custody, domestic violence and matrimonial disputes — handled with discretion and sensitivity across multiple jurisdictions.",
      icon: "HeartHandshake",
      highlights: ["Divorce & custody", "Maintenance", "DV proceedings"],
    },
    {
      key: "service",
      title: "Service & Academic Issues",
      blurb:
        "Service disputes, disciplinary proceedings, academic grievances, writ petitions and representation before administrative tribunals.",
      icon: "GraduationCap",
      highlights: ["Writ petitions", "Tribunal cases", "Grievances"],
    },
  ] as const,

  // ── Intake assistant (branding for the booking flow) ───────
  VOICE_AGENT: {
    name: "our intake team",
    intro:
      "Thanks for reaching out. We'll confirm a few details and get you booked with a verified advocate for your matter.",
    providers: ["vapi", "retell", "bland", "elevenlabs"],
  },

  // ── FAQ (objection handling) ──────────────────────────────
  FAQ: [
    {
      q: "How does booking a consultation work?",
      a: "Submit the consultation form with your case category and a short description. Your request is logged and you receive an email confirmation. An advocate from the directory who handles your matter is scheduled for your consultation — usually within a day during working hours.",
    },
    {
      q: "What does a consultation cost?",
      a: "Consultation fees are set by each advocate and are shown when you choose a lawyer from the directory before you book. There are no hidden platform charges for submitting your request.",
    },
    {
      q: "Which locations do the advocates cover?",
      a: "The directory includes advocates across multiple districts. For clients who cannot travel, many advocates offer video consultations. You can see each advocate's location and consultation modes before booking.",
    },
    {
      q: "Can legal documents be drafted in regional languages?",
      a: "Yes. Many advocates on the platform draft notices, petitions, affidavits and written submissions in Telugu, Hindi, English or Tamil. Regional-language drafting is often decisive in lower courts where the bench prefers submissions in the local language.",
    },
    {
      q: "What documents should I bring to the first consultation?",
      a: "For property matters: title deed, sale agreement, tax receipts. For cheque bounce: the bounced cheque, bank return memo, prior notice. For family law: marriage certificate, address proof, financial documents. If you're unsure, upload whatever you have through the form — your advocate will tell you what else is needed.",
    },
    {
      q: "Is my information kept confidential?",
      a: "Yes. Case details, documents and voice notes are stored securely and shared only with the advocate handling your matter. We follow Bar Council of India guidelines on client confidentiality, and your data is never shared with third parties without your written consent.",
    },
    {
      q: "What if I need urgent help at night or on a weekend?",
      a: "Submit the form anytime — your request is queued and confirmed by email as soon as it is reviewed during working hours. For genuine emergencies (arrest, imminent eviction, domestic violence), seek immediate assistance through local channels in addition to booking.",
    },
    {
      q: "Are fees fixed or hourly?",
      a: "It depends on the advocate and the matter. Notice drafting and document review are often fixed-fee, while court representation is usually a staged fee tied to hearings. After your first consultation you'll receive a written engagement letter with transparent fees — no surprises.",
    },
  ] as const,
} as const

export type PracticeArea = (typeof lawyerProfile.PRACTICE_AREAS)[number]

// Derived helpers
export const lawyerInitials = lawyerProfile.LAWYER_NAME.replace(
  /Advocate\s+/i,
  "",
)
  .split(" ")
  .map((w) => w[0])
  .slice(0, 2)
  .join("")
  .toUpperCase()

export const lawyerSlug = lawyerProfile.LAWYER_NAME.toLowerCase()
  .replace(/[^a-z\s]/g, "")
  .replace(/\s+/g, "-")

/**
 * Lawyer Profile — Single Source of Truth
 * -------------------------------------------------------------
 * Change ONLY the values in this file to redeploy the entire
 * premium legal SaaS site for any other lawyer.
 * Every component reads from this config; no hardcoded lawyer
 * data exists anywhere else in the codebase.
 */

export const lawyerProfile = {
  // ── Identity ───────────────────────────────────────────────
  LAWYER_NAME: "Advocate K. Pavani Kumari",
  LAW_FIRM_NAME: "Pavani Kumari Legal Associates",
  TAGLINE:
    "Sharp drafting. Multilingual counsel. Result-oriented representation.",
  PROFILE_IMAGE: "", // empty → falls back to elegant monogram avatar
  LOGO: "", // empty → falls back to monogram lockup in navbar

  // ── Contact ────────────────────────────────────────────────
  PHONE: "+91 98765 43210",
  WHATSAPP: "+91 98765 43210",
  EMAIL: "contact@pavanikumariaassoc.in",
  OFFICE_ADDRESS:
    "Teja Complex, opp. Mangalagiri Court Building, beside Akhilandeswari Temple, Mangalagiri, Andhra Pradesh 522503",
  GOOGLE_MAPS_LINK:
    "https://www.google.com/maps/search/?api=1&query=Mangalagiri+Court+Building",
  CITY: "Mangalagiri, Andhra Pradesh",

  // ── Credentials ────────────────────────────────────────────
  YEARS_EXPERIENCE: 5,
  LANGUAGES: ["Telugu", "English", "Hindi", "Tamil"],
  BAR_COUNCIL_NUMBER: "AP/1234/2020",
  CONSULTATION_FEE: "₹1,500 (waived for first call)",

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

  // ── Voice Agent ────────────────────────────────────────────
  VOICE_AGENT: {
    name: "Nyaya",
    intro:
      "Hi, I'm Nyaya — AI legal assistant to Advocate Pavani Kumari. I'll gather a few details and get you booked with the advocate.",
    providers: ["vapi", "retell", "bland", "elevenlabs"],
  },

  // ── Trust Stats (counters) ─────────────────────────────────
  TRUST_STATS: {
    yearsExperience: 5,
    casesHandled: 320,
    practiceAreas: 6,
    languages: 4,
    successRate: 94,
    responseMins: 15,
  },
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

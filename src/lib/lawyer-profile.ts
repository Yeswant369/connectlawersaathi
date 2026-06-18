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
  PROFILE_IMAGE: "/profile/pavani-portrait.png",
  LOGO: "/logo/pk-monogram.png",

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

  // ── Testimonials (social proof) ───────────────────────────
  TESTIMONIALS: [
    {
      name: "Suresh Reddy",
      role: "Property Owner · Mangalagiri",
      rating: 5,
      quote:
        "Advocate Pavani handled my boundary dispute with surgical precision. The Telugu drafting she submitted to the court was airtight — the injunction was granted in the first hearing itself.",
      case: "Property Dispute",
    },
    {
      name: "Lakshmi Prasad",
      role: "Tenant · Vijayawada",
      rating: 5,
      quote:
        "My landlord was trying to evict me illegally. Pavani garu drafted a single legal notice in Telugu and Hindi — within a week, the harassment stopped. Worth every rupee.",
      case: "Tenancy Matter",
    },
    {
      name: "Anil Kumar",
      role: "Business Owner · Guntur",
      rating: 5,
      quote:
        "Three cheque bounce cases, all settled in my favour. She knows the NI Act inside out and explains everything in plain Telugu. Finally a lawyer who actually picks up the phone.",
      case: "Cheque Bounce · NI Act",
    },
    {
      name: "Priya Sharma",
      role: "Mother of two · Mangalagiri",
      rating: 5,
      quote:
        "Going through a divorce was the hardest time of my life. Advocate Pavani was firm in court and compassionate outside it. She secured maintenance and custody without dragging the case.",
      case: "Family Law",
    },
    {
      name: "K. Venkatesh",
      role: "Consumer · Tenali",
      rating: 5,
      quote:
        "A builder had taken 8 lakhs and refused to deliver. Pavani filed the consumer complaint in English and followed up in Telugu during hearings. Got my money back with interest in 4 months.",
      case: "Consumer Dispute",
    },
    {
      name: "Dr. Ramana Rao",
      role: "Govt Employee · Mangalagiri",
      rating: 5,
      quote:
        "My service seniority issue had been pending for 2 years. She filed a writ and represented me in person. Order came in my favour within 6 hearings. Truly result-oriented.",
      case: "Service Matter",
    },
  ] as const,

  // ── FAQ (objection handling) ──────────────────────────────
  FAQ: [
    {
      q: "How quickly can I speak with the lawyer?",
      a: "Once you submit the consultation form, our AI assistant Nyaya calls you back within 15 minutes during working hours (9 AM – 7 PM IST, Mon–Sat). She confirms your case category, gathers any missing context, and books a direct consultation slot with Advocate Pavani — usually within 24 hours.",
    },
    {
      q: "What is the consultation fee?",
      a: `The first callback from Nyaya is completely free. The actual consultation fee is ${"₹1,500"} for a 30-minute session, which is adjusted against your case engagement if you choose to proceed. For urgent matters, same-day consultations are available.`,
    },
    {
      q: "Do you handle cases outside Mangalagiri?",
      a: "Yes. While the office is in Mangalagiri (beside the Court Building), Advocate Pavani represents clients across Andhra Pradesh — including Vijayawada, Guntur, Tenali, and surrounding districts. For outstation clients, video consultations are available in Telugu, Hindi, English, and Tamil.",
    },
    {
      q: "Can you draft legal documents in regional languages?",
      a: "Yes — this is one of our signature strengths. Notices, petitions, affidavits, and written submissions can be drafted in Telugu, Hindi, English, or Tamil. Regional-language drafting is often decisive in lower courts where the bench prefers submissions in the local language.",
    },
    {
      q: "What documents should I bring to the first consultation?",
      a: "For property matters: title deed, sale agreement, tax receipts. For cheque bounce: the bounced cheque, bank return memo, prior notice. For family law: marriage certificate, address proof, financial documents. If you're unsure, just upload whatever you have through the form — Nyaya will tell you what else is needed.",
    },
    {
      q: "Is my information kept confidential?",
      a: "Absolutely. All case details, documents, and voice notes are stored with encryption and accessible only to Advocate Pavani. We follow Bar Council of India guidelines on client confidentiality. Your data is never shared with third parties without your written consent.",
    },
    {
      q: "What if I need urgent help at night or on Sunday?",
      a: "Submit the form anytime — Nyaya queues your request and calls you first thing the next working morning. For genuine emergencies (arrest, imminent eviction, domestic violence), call the office number directly and leave a voicemail; we monitor these for urgent matters.",
    },
    {
      q: "Do you offer fixed-fee packages or only hourly billing?",
      a: "Both. Notice drafting and document review are typically fixed-fee. Court representation is usually a staged fee tied to hearings. After your first consultation, you'll receive a written engagement letter with transparent fees — no surprises.",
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

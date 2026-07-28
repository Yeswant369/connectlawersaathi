"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Phone,
  Video,
  MapPin,
  Upload,
  Mic,
  X,
  CheckCircle2,
  ArrowRight,
  Loader2,
  FileText,
  ShieldCheck,
  Calendar as CalendarIcon,
  Clock,
  Scale,
  Building2,
  Check,
  Lock,
  CalendarCheck,
  LogIn,
} from "lucide-react"
import { VoiceRecorder } from "./voice-recorder"
import { CustomDropdown } from "./custom-dropdown"
import { CustomDatePicker } from "./custom-date-picker"
import {
  consultationSchema,
  legalCategories,
  consultationTypes,
  type ConsultationInput,
} from "@/lib/consultation-schema"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { useClientAuth } from "@/lib/client-auth"
import { useViewStore } from "@/lib/view-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/hooks/use-toast"

interface UploadedFile {
  name: string
  size: number
  type: string
  url?: string
}

interface DirectoryLawyer {
  id: string
  name: string
  firm: string | null
  title: string | null
  city: string | null
  specialization: string | null
  practiceAreas: string[] | null
  portraitUrl: string | null
}

export function ConsultationForm() {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [docs, setDocs] = useState<UploadedFile[]>([])
  const [voiceName, setVoiceName] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const [lawyers, setLawyers] = useState<DirectoryLawyer[]>([])
  const [loadingLawyers, setLoadingLawyers] = useState(true)
  const { toast } = useToast()
  const { user, profile, loading: authLoading } = useClientAuth()
  const { openAuth, openBookings } = useViewStore()

  // Gate form rendering until after client mount to avoid SSR hydration
  // mismatches caused by browser extensions (e.g. DuckDuckGo) that inject
  // attributes onto form fields before React hydrates.
  useEffect(() => setMounted(true), [])

  // Load the public lawyer directory.
  useEffect(() => {
    const loadLawyers = async () => {
      try {
        const res = await fetch("/api/lawyers")
        const data = await res.json()
        if (data && Array.isArray(data.lawyers)) {
          setLawyers(data.lawyers)
        }
      } catch (err) {
        console.error("Failed to load lawyers:", err)
      } finally {
        setLoadingLawyers(false)
      }
    }
    loadLawyers()
  }, [])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ConsultationInput>({
    resolver: zodResolver(consultationSchema),
    defaultValues: {
      lawyerId: "",
      lawyerName: "",
      fullName: "",
      phone: "",
      email: "",
      city: "",
      legalCategory: "",
      caseDescription: "",
      consultationType: "phone",
      preferredDate: "",
      preferredTime: "",
      documents: [],
      voiceNoteName: "",
    },
  })

  const consultationType = watch("consultationType")
  const legalCategory = watch("legalCategory")
  const preferredDate = watch("preferredDate")
  const preferredTime = watch("preferredTime")
  const lawyerId = watch("lawyerId")

  const selectedLawyer = lawyers.find((l) => l.id === lawyerId)

  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)

  // Fetch availability whenever BOTH a lawyer and a date are selected.
  useEffect(() => {
    if (!lawyerId || !preferredDate) {
      setAvailableSlots([])
      return
    }
    let cancelled = false
    const loadAvailability = async () => {
      setLoadingSlots(true)
      try {
        const res = await fetch(
          `/api/availability?lawyerId=${encodeURIComponent(lawyerId)}&date=${encodeURIComponent(preferredDate)}`,
        )
        const data = await res.json()
        if (!cancelled && data && Array.isArray(data.slots)) {
          setAvailableSlots(data.slots)
        }
      } catch (err) {
        console.error("Failed to load availability:", err)
        if (!cancelled) setAvailableSlots([])
      } finally {
        if (!cancelled) setLoadingSlots(false)
      }
    }
    loadAvailability()
    return () => {
      cancelled = true
    }
  }, [lawyerId, preferredDate])

  // Clear a chosen time if it's no longer among the available slots.
  useEffect(() => {
    if (preferredTime && !availableSlots.includes(preferredTime)) {
      setValue("preferredTime", "", { shouldValidate: true })
    }
  }, [availableSlots, preferredTime, setValue])

  // Prefill the client's identity fields from their profile once signed in.
  useEffect(() => {
    if (!user) return
    if (profile?.name) setValue("fullName", profile.name)
    setValue("email", profile?.email || user.email || "")
    if (profile?.phone) {
      setValue("phone", profile.phone.replace(/^\+91\s?/, "").trim())
    }
    if (profile?.city) setValue("city", profile.city)
  }, [user, profile, setValue])
  const onUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return
      const file = files[0]
      try {
        const fd = new FormData()
        fd.append("file", file)
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const json = await res.json()
        if (!json.ok) throw new Error(json.error || "Upload failed")
        
        const newDoc = {
          name: json.name,
          size: json.size,
          type: json.type,
          url: json.url,
          file_name: json.name,
          file_url: json.url,
          file_type: json.type,
          created_at: json.uploadedAt,
        }
        
        setDocs((prev) => [...prev, newDoc])
        setValue("documents", [...(docs ?? []), newDoc])
        
        toast({
          title: "Document added",
          description: json.name,
        })
      } catch (e) {
        toast({
          title: "Upload failed",
          description: String(e),
          variant: "destructive",
        })
      }
    },
    [docs, setValue, toast],
  )

  const handleVoiceComplete = useCallback(
    async (audio: { blob: Blob; url: string; durationSec: number; name: string }) => {
      try {
        const fd = new FormData()
        fd.append("file", audio.blob, audio.name)
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const json = await res.json()
        if (!json.ok) throw new Error(json.error || "Voice upload failed")
        setVoiceName(json.name)
        setValue("voiceNoteName", json.url)
      } catch {
        // Silently ignore
      }
    },
    [setValue],
  )

  const handleVoiceClear = useCallback(() => {
    setVoiceName(null)
    setValue("voiceNoteName", "")
  }, [setValue])

  const onSubmit = async (data: ConsultationInput) => {
    setSubmitting(true)
    try {
      const cleanPhone = data.phone.trim().replace(/^(\+91\s*)/, "")
      const formattedPhone = `+91 ${cleanPhone}`
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, phone: formattedPhone, documents: docs }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.status === 401) {
        toast({
          title: "Please sign in to book",
          description:
            json.error || "Your session has expired. Sign in to continue.",
          variant: "destructive",
        })
        openAuth()
        return
      }
      if (!res.ok) throw new Error(json.error || "Submission failed")
      setSuccess(true)
      // Reset case fields but keep the client's identity prefilled for a
      // possible follow-up request.
      reset({
        lawyerId: "",
        lawyerName: "",
        fullName: profile?.name || "",
        phone: (profile?.phone || "").replace(/^\+91\s?/, "").trim(),
        email: profile?.email || user?.email || "",
        city: profile?.city || "",
        legalCategory: "",
        caseDescription: "",
        consultationType: "phone",
        preferredDate: "",
        preferredTime: "",
        documents: [],
        voiceNoteName: "",
      })
      setDocs([])
      setVoiceName(null)
    } catch (e) {
      toast({
        title: "Could not submit",
        description: String(e),
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="consult" className="relative py-24 sm:py-32">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 50% 0%, oklch(0.78 0.13 75 / 0.08) 0%, transparent 60%)",
          }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-8 items-start">
          {/* Left — pitch */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:sticky lg:top-28"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-[11px] uppercase tracking-[0.2em] text-ink-soft mb-4">
              <span className="w-1 h-1 rounded-full bg-accent" />
              Book your consultation
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ink">
              Get legal help{" "}
              <span className="text-gradient-gold">now.</span>
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Choose your advocate, pick an available slot, and share your case.
              You&rsquo;ll get an instant email confirmation — and a reminder the
              day before your consultation.
            </p>

            {/* What happens next */}
            <div className="mt-6 glass rounded-2xl p-5">
              <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-3">
                What happens next
              </div>
              <ol className="space-y-3">
                {[
                  { icon: CheckCircle2, label: "We confirm your request by email right away." },
                  { icon: FileText, label: "Your advocate reviews your case, documents and voice note." },
                  { icon: ShieldCheck, label: "You get a reminder the day before your appointment." },
                ].map((s, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 shrink-0 rounded-lg bg-ink flex items-center justify-center">
                      <s.icon className="w-3.5 h-3.5 text-accent" />
                    </div>
                    <span className="text-sm text-muted-foreground">{s.label}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Trust strip */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { icon: ShieldCheck, label: "Encrypted" },
                { icon: FileText, label: "Bar verified" },
                { icon: CheckCircle2, label: "Instant confirm" },
              ].map((t) => (
                <div
                  key={t.label}
                  className="glass rounded-xl p-3 text-center"
                >
                  <t.icon className="w-4 h-4 text-accent mx-auto mb-1" />
                  <div className="text-[10px] text-muted-foreground">
                    {t.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — form card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="glass-strong rounded-3xl p-6 sm:p-8 shadow-premium"
          >
            {!mounted || authLoading ? (
              <div className="h-[480px] flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
              </div>
            ) : !user ? (
              <motion.div
                key="signin-gate"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-12 text-center flex flex-col items-center"
              >
                <div className="w-20 h-20 rounded-full bg-ink flex items-center justify-center mb-6 ring-1 ring-accent/30">
                  <Lock className="w-8 h-8 text-accent" />
                </div>
                <h3 className="font-serif-display text-2xl text-ink mb-2">
                  Sign in to book your consultation
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
                  Booking requires a free client account so your advocate can
                  reach you and you can track every consultation in one place.
                </p>
                <Button
                  onClick={openAuth}
                  className="gap-2 bg-ink text-background hover:bg-ink-soft h-12 px-6 shadow-premium group"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in to continue
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <p className="mt-5 text-[11px] text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                  Your information is encrypted and stored securely.
                </p>
              </motion.div>
            ) : (
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                    className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                  </motion.div>
                  <h3 className="font-serif-display text-2xl text-ink mb-2">
                    You&rsquo;re in good hands.
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
                    Your consultation request has been sent. Check your email for a
                    confirmation — you&rsquo;ll also get a reminder before your
                    appointment.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Button
                      onClick={openBookings}
                      className="gap-2 bg-ink text-background hover:bg-ink-soft"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      View my consultations
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSuccess(false)}
                      className="gap-2"
                    >
                      Submit another request
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit(onSubmit)}
                  className="consult-form space-y-5"
                >
                  {/* Step 1 — Choose your lawyer */}
                  <div className="space-y-2.5">
                    <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-ink-soft" /> Choose Your Lawyer{" "}
                      <span className="text-destructive ml-0.5">*</span>
                    </Label>

                    {loadingLawyers ? (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {[0, 1].map((i) => (
                          <div
                            key={i}
                            className="h-[76px] rounded-xl border border-border bg-background/60 animate-pulse"
                          />
                        ))}
                      </div>
                    ) : lawyers.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border bg-background/60 p-4 text-center text-xs text-muted-foreground">
                        No lawyers are currently available for booking. Please check
                        back soon.
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {lawyers.map((l) => {
                          const active = lawyerId === l.id
                          return (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => {
                                setValue("lawyerId", l.id, { shouldValidate: true })
                                setValue("lawyerName", l.name)
                              }}
                              className={`relative text-left rounded-xl border p-3 flex items-center gap-3 transition-all ${
                                active
                                  ? "border-accent bg-accent/10 shadow-gold-glow"
                                  : "border-border hover:border-accent/40 bg-background/60"
                              }`}
                            >
                              <div className="relative w-11 h-11 shrink-0 rounded-lg overflow-hidden ring-1 ring-accent/20 bg-ink flex items-center justify-center">
                                {l.portraitUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={l.portraitUrl}
                                    alt={l.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-[11px] font-serif-display text-gradient-gold">
                                    {l.name
                                      .replace(/Advocate\s+/i, "")
                                      .split(" ")
                                      .map((w) => w[0])
                                      .slice(0, 2)
                                      .join("")
                                      .toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold text-ink truncate">
                                  {l.name}
                                </div>
                                {(l.firm || l.title) && (
                                  <div className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                                    <Building2 className="w-3 h-3 shrink-0 text-accent" />
                                    {l.firm || l.title}
                                  </div>
                                )}
                                {(l.specialization || l.city) && (
                                  <div className="text-[10px] text-muted-foreground truncate">
                                    {[l.specialization, l.city]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </div>
                                )}
                              </div>
                              {active && (
                                <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                                  <Check className="w-3 h-3 text-accent-foreground" />
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {errors.lawyerId && (
                      <p className="text-xs text-destructive">
                        {errors.lawyerId.message}
                      </p>
                    )}
                  </div>

                  {selectedLawyer && (
                    <div className="flex items-center gap-2 rounded-xl bg-ink/5 border border-accent/20 px-3 py-2 text-xs text-ink">
                      <Scale className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span>
                        Booking with{" "}
                        <span className="font-semibold">{selectedLawyer.name}</span>
                        {selectedLawyer.firm && (
                          <span className="text-muted-foreground">
                            {" "}
                            · {selectedLawyer.firm}
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Row 1 */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName" className="text-xs uppercase tracking-wide text-ink-soft">
                        Full Name <span className="text-destructive ml-0.5">*</span>
                      </Label>
                      <Input
                        id="fullName"
                        placeholder="Enter your name"
                        className="h-11 bg-background/60"
                        suppressHydrationWarning
                        {...register("fullName")}
                      />
                      {errors.fullName && (
                        <p className="text-xs text-destructive">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="phone" className="text-xs uppercase tracking-wide text-ink-soft">
                        Phone Number <span className="text-destructive ml-0.5">*</span>
                      </Label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 text-sm text-ink-soft select-none font-medium">
                          +91&nbsp;
                        </span>
                        <Input
                          id="phone"
                          type="tel"
                          maxLength={10}
                          placeholder="Enter 10-digit number"
                          className="h-11 bg-background/60 pl-12"
                          suppressHydrationWarning
                          {...register("phone")}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs text-destructive">
                          {errors.phone.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 2 */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs uppercase tracking-wide text-ink-soft">
                        Email Address <span className="text-destructive ml-0.5">*</span>
                        <span className="ml-1.5 normal-case tracking-normal text-[10px] text-muted-foreground">
                          (account email)
                        </span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email address"
                        className="h-11 bg-background/60 read-only:opacity-80 read-only:cursor-not-allowed"
                        readOnly
                        suppressHydrationWarning
                        {...register("email")}
                      />
                      {errors.email && (
                        <p className="text-xs text-destructive">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="city" className="text-xs uppercase tracking-wide text-ink-soft">
                        City <span className="text-destructive ml-0.5">*</span>
                      </Label>
                      <Input
                        id="city"
                        placeholder="Enter your city"
                        className="h-11 bg-background/60"
                        suppressHydrationWarning
                        {...register("city")}
                      />
                      {errors.city && (
                        <p className="text-xs text-destructive">
                          {errors.city.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Legal category */}
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wide text-ink-soft">
                      Legal Category <span className="text-destructive ml-0.5">*</span>
                    </Label>
                    <CustomDropdown
                      id="legalCategory"
                      name="legalCategory"
                      value={legalCategory ?? ""}
                      onChange={(v) =>
                        setValue("legalCategory", v, { shouldValidate: true })
                      }
                      options={legalCategories.map((c) => ({
                        value: c,
                        label: c,
                      }))}
                      placeholder="Select category"
                      error={!!errors.legalCategory}
                    />
                    {errors.legalCategory && (
                      <p className="text-xs text-destructive">
                        {errors.legalCategory.message}
                      </p>
                    )}
                  </div>

                  {/* Case description */}
                  <div className="space-y-1.5">
                    <Label htmlFor="caseDescription" className="text-xs uppercase tracking-wide text-ink-soft">
                      Case Description <span className="text-destructive ml-0.5">*</span>
                    </Label>
                    <Textarea
                      id="caseDescription"
                      rows={4}
                      placeholder="Enter your case description — what happened, what you need help with, and any deadlines..."
                      className="bg-background/60 resize-y min-h-[120px] field-sizing-content"
                      suppressHydrationWarning
                      {...register("caseDescription")}
                    />
                    {errors.caseDescription && (
                      <p className="text-xs text-destructive">
                        {errors.caseDescription.message}
                      </p>
                    )}
                  </div>

                  {/* Consultation type */}
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wide text-ink-soft">
                      Preferred Consultation Type <span className="text-destructive ml-0.5">*</span>
                    </Label>
                    <RadioGroup
                      value={consultationType}
                      onValueChange={(v) =>
                        setValue("consultationType", v as ConsultationInput["consultationType"], { shouldValidate: true })
                      }
                      className="grid grid-cols-3 gap-3"
                    >
                      {consultationTypes.map((t) => {
                        const Icon = t.icon === "Phone" ? Phone : t.icon === "Video" ? Video : MapPin
                        const active = consultationType === t.value
                        return (
                          <Label
                            key={t.value}
                            htmlFor={`ct-${t.value}`}
                            className={`cursor-pointer rounded-xl border p-3 flex flex-col items-center gap-1.5 transition-all ${
                              active
                                ? "border-accent bg-accent/10 shadow-gold-glow"
                                : "border-border hover:border-accent/40 bg-background/60"
                            }`}
                          >
                            <RadioGroupItem
                              id={`ct-${t.value}`}
                              value={t.value}
                              className="sr-only"
                            />
                            <Icon className={`w-4 h-4 ${active ? "text-accent" : "text-ink-soft"}`} />
                            <span className={`text-[11px] font-medium ${active ? "text-ink" : "text-muted-foreground"}`}>
                              {t.label}
                            </span>
                          </Label>
                        )
                      })}
                    </RadioGroup>
                  </div>

                  {/* Date & Time Row — requires a lawyer to be selected first */}
                  <div className="space-y-2">
                    {!lawyerId && (
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                        <Scale className="w-3 h-3 text-accent" />
                        Select a lawyer above to see available dates and times.
                      </p>
                    )}
                    <div
                      className={`grid sm:grid-cols-2 gap-4 transition-opacity ${
                        !lawyerId ? "opacity-50 pointer-events-none select-none" : ""
                      }`}
                      aria-disabled={!lawyerId}
                    >
                      <div className="space-y-1.5">
                        <Label htmlFor="preferredDate" className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-ink-soft" /> Preferred Date <span className="text-destructive ml-0.5">*</span>
                        </Label>
                        <CustomDatePicker
                          id="preferredDate"
                          name="preferredDate"
                          value={preferredDate}
                          onChange={(v) =>
                            setValue("preferredDate", v, { shouldValidate: true })
                          }
                          placeholder="Select date"
                          error={!!errors.preferredDate}
                        />
                        {errors.preferredDate && (
                          <p className="text-xs text-destructive">
                            {errors.preferredDate.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="preferredTime" className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-ink-soft" /> Preferred Time <span className="text-destructive ml-0.5">*</span>
                        </Label>
                        <CustomDropdown
                          id="preferredTime"
                          name="preferredTime"
                          value={preferredTime ?? ""}
                          onChange={(v) =>
                            setValue("preferredTime", v, { shouldValidate: true })
                          }
                          options={availableSlots.map((slot) => ({
                            value: slot,
                            label: slot,
                          }))}
                          placeholder={
                            loadingSlots
                              ? "Loading slots..."
                              : !preferredDate
                              ? "Pick a date first"
                              : availableSlots.length === 0
                              ? "No slots available"
                              : "Select time"
                          }
                          error={!!errors.preferredTime}
                        />
                        {preferredDate &&
                          !loadingSlots &&
                          availableSlots.length === 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              No slots available for this date — pick another day.
                            </p>
                          )}
                        {errors.preferredTime && (
                          <p className="text-xs text-destructive">
                            {errors.preferredTime.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Voice recorder (live) */}
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                      <Mic className="w-3 h-3" /> Voice Note{" "}
                      <span className="text-destructive ml-0.5">*</span>
                    </Label>
                    <VoiceRecorder
                      onRecordingComplete={handleVoiceComplete}
                      onClear={handleVoiceClear}
                    />
                    {voiceName && (
                      <p className="text-[10px] text-muted-foreground">
                        Attached: <span className="font-mono">{voiceName}</span>
                      </p>
                    )}
                    {errors.voiceNoteName && (
                      <p className="text-xs text-destructive">
                        {errors.voiceNoteName.message}
                      </p>
                    )}
                  </div>

                  {/* Document upload */}
                  <div className="space-y-1.5">
                    <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                      <Upload className="w-3 h-3" /> Documents{" "}
                      <span className="text-destructive ml-0.5">*</span>
                    </Label>
                    <label className="cursor-pointer block">
                      <div className="border border-dashed border-border rounded-xl p-3 text-center hover:border-accent/50 transition-colors bg-background/60">
                        <span className="text-xs text-muted-foreground">
                          {docs.length > 0
                            ? `${docs.length} file(s) attached`
                            : "Tap to upload PDF / image / document"}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept=".pdf,image/*,.doc,.docx,.txt,.rtf"
                        multiple
                        className="hidden"
                        onChange={(e) => onUpload(e.target.files)}
                      />
                    </label>
                    {errors.documents && (
                      <p className="text-xs text-destructive">
                        {typeof errors.documents.message === "string"
                          ? errors.documents.message
                          : "Please upload at least one PDF document"}
                      </p>
                    )}
                  </div>

                  {/* Doc chips */}
                  {docs.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {docs.map((d, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-accent/10 text-xs text-ink"
                        >
                          <FileText className="w-3 h-3" />
                          <span className="max-w-[140px] truncate">{d.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = docs.filter((_, idx) => idx !== i)
                              setDocs(next)
                              setValue(
                                "documents",
                                next.map((f) => ({ name: f.name, size: f.size, type: f.type })),
                              )
                            }}
                            className="hover:text-destructive"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 bg-ink text-background hover:bg-ink-soft gap-2 shadow-premium group"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Book Consultation
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </Button>

                  <p className="text-[10px] text-muted-foreground text-center">
                    By submitting, you agree to be contacted by{" "}
                    {lawyerProfile.LAW_FIRM_NAME}. Your information is encrypted
                    and stored securely.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

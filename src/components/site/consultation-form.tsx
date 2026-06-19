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
  Bot,
} from "lucide-react"
import { VoiceRecorder } from "./voice-recorder"
import { CustomDropdown } from "./custom-dropdown"
import {
  consultationSchema,
  legalCategories,
  consultationTypes,
  type ConsultationInput,
} from "@/lib/consultation-schema"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { VoiceWave } from "./ai-assistant-orb"
import { useToast } from "@/hooks/use-toast"

interface UploadedFile {
  name: string
  size: number
  type: string
  url?: string
}

export function ConsultationForm() {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [docs, setDocs] = useState<UploadedFile[]>([])
  const [voiceName, setVoiceName] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)
  const { toast } = useToast()

  // Gate form rendering until after client mount to avoid SSR hydration
  // mismatches caused by browser extensions (e.g. DuckDuckGo) that inject
  // attributes onto form fields before React hydrates.
  useEffect(() => setMounted(true), [])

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
      fullName: "",
      phone: "",
      email: "",
      city: "",
      legalCategory: "",
      caseDescription: "",
      consultationType: "phone",
      documents: [],
      voiceNoteName: "",
    },
  })

  const consultationType = watch("consultationType")
  const legalCategory = watch("legalCategory")

  const onUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return
      // Validate every selected file is a PDF — reject non-PDF files
      const pdfFiles = Array.from(files).filter(
        (f) =>
          f.type === "application/pdf" ||
          f.name.toLowerCase().endsWith(".pdf"),
      )
      if (pdfFiles.length === 0) {
        toast({
          title: "Only PDF files allowed",
          description: "Please upload your document in PDF format.",
          variant: "destructive",
        })
        return
      }
      // Upload the first PDF (single-file picker pattern)
      const file = pdfFiles[0]
      try {
        const fd = new FormData()
        fd.append("file", file)
        fd.append("kind", "document")
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const json = await res.json()
        if (!json.ok) throw new Error(json.error || "Upload failed")
        setDocs((prev) => [
          ...prev,
          { name: json.name, size: json.size, type: json.type, url: json.url },
        ])
        setValue("documents", [
          ...(docs ?? []),
          { name: json.name, size: json.size, type: json.type },
        ])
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

  // Handle voice recording completion — uploads the blob silently.
  // No toast notification on success or failure (per request);
  // the inline recorder UI itself shows the recorded state.
  const handleVoiceComplete = useCallback(
    async (audio: { blob: Blob; url: string; durationSec: number; name: string }) => {
      try {
        const fd = new FormData()
        fd.append("file", audio.blob, audio.name)
        fd.append("kind", "voice")
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const json = await res.json()
        if (!json.ok) throw new Error(json.error || "Voice upload failed")
        setVoiceName(json.name)
        setValue("voiceNoteName", json.name)
      } catch {
        // Silently ignore — the inline recorder UI already shows the
        // recording is available for playback. The voice note is optional.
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
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, documents: docs }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Submission failed")
      setSuccess(true)
      reset()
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
              Fill the form. Within minutes, {lawyerProfile.VOICE_AGENT.name}{" "}
              will call you to confirm your slot with{" "}
              {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")}.
            </p>

            {/* Voice agent preview */}
            <div className="mt-6 glass rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-ink flex items-center justify-center">
                  <Bot className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-ink">
                    {lawyerProfile.VOICE_AGENT.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    AI legal assistant · {lawyerProfile.LANGUAGES.length}{" "}
                    languages
                  </div>
                </div>
              </div>
              <VoiceWave bars={28} className="h-8" />
              <p className="mt-3 text-xs text-muted-foreground italic">
                &ldquo;{lawyerProfile.VOICE_AGENT.intro}&rdquo;
              </p>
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
            {!mounted ? (
              <div className="h-[480px] flex items-center justify-center">
                <div className="w-6 h-6 rounded-full border-2 border-accent/30 border-t-accent animate-spin" />
              </div>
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
                    Your request has been logged. {lawyerProfile.VOICE_AGENT.name}{" "}
                    will call you shortly to confirm your consultation slot.
                  </p>
                  <VoiceWave bars={20} className="h-6 mb-6 opacity-70" />
                  <Button
                    variant="outline"
                    onClick={() => setSuccess(false)}
                    className="gap-2"
                  >
                    Submit another request
                  </Button>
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
                      <Input
                        id="phone"
                        placeholder="Enter your phone number"
                        className="h-11 bg-background/60"
                        suppressHydrationWarning
                        {...register("phone")}
                      />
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
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email address"
                        className="h-11 bg-background/60"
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
                      className="bg-background/60 resize-none"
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
                            ? `${docs.length} PDF file(s) attached`
                            : "Tap to upload PDF document"}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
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

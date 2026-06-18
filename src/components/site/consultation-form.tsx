"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useState, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Phone,
  Video,
  MapPin,
  Calendar,
  Clock,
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
import {
  consultationSchema,
  legalCategories,
  consultationTypes,
  timeSlots,
  type ConsultationInput,
} from "@/lib/consultation-schema"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  const { toast } = useToast()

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
      preferredDate: "",
      preferredTime: "",
      documents: [],
      voiceNoteName: null,
    },
  })

  const consultationType = watch("consultationType")
  const legalCategory = watch("legalCategory")
  const preferredDate = watch("preferredDate")
  const preferredTime = watch("preferredTime")

  const onUpload = useCallback(
    async (files: FileList | null, kind: "document" | "voice") => {
      if (!files || files.length === 0) return
      const file = files[0]
      try {
        const fd = new FormData()
        fd.append("file", file)
        fd.append("kind", kind)
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const json = await res.json()
        if (!json.ok) throw new Error(json.error || "Upload failed")
        if (kind === "voice") {
          setVoiceName(json.name)
          setValue("voiceNoteName", json.name)
        } else {
          setDocs((prev) => [
            ...prev,
            { name: json.name, size: json.size, type: json.type, url: json.url },
          ])
          setValue("documents", [
            ...(docs ?? []),
            { name: json.name, size: json.size, type: json.type },
          ])
        }
        toast({
          title: kind === "voice" ? "Voice note uploaded" : "Document added",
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

  const today = new Date().toISOString().slice(0, 10)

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
                  className="space-y-5"
                >
                  {/* Row 1 */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName" className="text-xs uppercase tracking-wide text-ink-soft">
                        Full Name
                      </Label>
                      <Input
                        id="fullName"
                        placeholder="e.g. Rajesh Kumar"
                        className="h-11 bg-background/60"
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
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        placeholder="+91 98765 43210"
                        className="h-11 bg-background/60"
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
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@email.com"
                        className="h-11 bg-background/60"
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
                        City
                      </Label>
                      <Input
                        id="city"
                        placeholder="e.g. Vijayawada"
                        className="h-11 bg-background/60"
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
                      Legal Category
                    </Label>
                    <Select
                      value={legalCategory}
                      onValueChange={(v) => setValue("legalCategory", v, { shouldValidate: true })}
                    >
                      <SelectTrigger className="h-11 bg-background/60">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {legalCategories.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.legalCategory && (
                      <p className="text-xs text-destructive">
                        {errors.legalCategory.message}
                      </p>
                    )}
                  </div>

                  {/* Case description */}
                  <div className="space-y-1.5">
                    <Label htmlFor="caseDescription" className="text-xs uppercase tracking-wide text-ink-soft">
                      Case Description
                    </Label>
                    <Textarea
                      id="caseDescription"
                      rows={4}
                      placeholder="Briefly describe what happened, what you need help with, and any deadlines..."
                      className="bg-background/60 resize-none"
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
                      Preferred Consultation Type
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

                  {/* Date + time */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="preferredDate" className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" /> Preferred Date
                      </Label>
                      <Input
                        id="preferredDate"
                        type="date"
                        min={today}
                        className="h-11 bg-background/60"
                        {...register("preferredDate")}
                      />
                      {errors.preferredDate && (
                        <p className="text-xs text-destructive">
                          {errors.preferredDate.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                        <Clock className="w-3 h-3" /> Preferred Time
                      </Label>
                      <Select
                        value={preferredTime}
                        onValueChange={(v) => setValue("preferredTime", v, { shouldValidate: true })}
                      >
                        <SelectTrigger className="h-11 bg-background/60">
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.preferredTime && (
                        <p className="text-xs text-destructive">
                          {errors.preferredTime.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Uploads */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    {/* Voice note */}
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                        <Mic className="w-3 h-3" /> Voice Note
                      </Label>
                      <label className="cursor-pointer block">
                        <div className="border border-dashed border-border rounded-xl p-3 text-center hover:border-accent/50 transition-colors bg-background/60">
                          {voiceName ? (
                            <span className="text-xs text-ink-soft truncate block">
                              🎙 {voiceName}
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Tap to upload audio
                            </span>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => onUpload(e.target.files, "voice")}
                        />
                      </label>
                    </div>

                    {/* Document */}
                    <div className="space-y-1.5">
                      <Label className="text-xs uppercase tracking-wide text-ink-soft flex items-center gap-1.5">
                        <Upload className="w-3 h-3" /> Documents
                      </Label>
                      <label className="cursor-pointer block">
                        <div className="border border-dashed border-border rounded-xl p-3 text-center hover:border-accent/50 transition-colors bg-background/60">
                          <span className="text-xs text-muted-foreground">
                            {docs.length > 0
                              ? `${docs.length} file(s) attached`
                              : "Tap to upload PDF / image"}
                          </span>
                        </div>
                        <input
                          type="file"
                          accept=".pdf,image/*,.doc,.docx"
                          multiple
                          className="hidden"
                          onChange={(e) => onUpload(e.target.files, "document")}
                        />
                      </label>
                    </div>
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
          </motion.div>
        </div>
      </div>
    </section>
  )
}

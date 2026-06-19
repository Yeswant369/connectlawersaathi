"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Mic, Square, Play, Pause, Trash2, AlertCircle } from "lucide-react"

interface VoiceRecorderProps {
  onRecordingComplete: (audio: {
    blob: Blob
    url: string
    durationSec: number
    name: string
  }) => void
  onClear?: () => void
}

type RecorderState = "idle" | "recording" | "recorded" | "error"

export function VoiceRecorder({
  onRecordingComplete,
  onClear,
}: VoiceRecorderProps) {
  const [state, setState] = useState<RecorderState>("idle")
  const [errorMsg, setErrorMsg] = useState<string>("")
  const [duration, setDuration] = useState(0)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  // Playback track state
  const [currentTime, setCurrentTime] = useState(0)
  const [totalDuration, setTotalDuration] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const audioElRef = useRef<HTMLAudioElement | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTimer()
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const startTimer = () => {
    stopTimer()
    setDuration(0)
    timerRef.current = setInterval(() => {
      setDuration((d) => d + 1)
    }, 1000)
  }

  const formatTime = (sec: number) => {
    if (!isFinite(sec) || sec < 0) sec = 0
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }

  const startRecording = useCallback(async () => {
    setErrorMsg("")
    setState("idle")
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Voice recording is not supported in this browser.")
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      })
      streamRef.current = stream

      const mr = new MediaRecorder(stream)
      mediaRecorderRef.current = mr
      chunksRef.current = []

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: mr.mimeType || "audio/webm",
        })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        setState("recorded")
        // The actual audio duration will come from the loadedmetadata event
        onRecordingComplete({
          blob,
          url,
          durationSec: duration,
          name: `voice-note-${Date.now()}.webm`,
        })
        // Stop all tracks to release the mic indicator
        streamRef.current?.getTracks().forEach((t) => t.stop())
      }

      mr.start()
      setState("recording")
      startTimer()
    } catch (e) {
      const err = e as Error
      if (err.name === "NotAllowedError") {
        setErrorMsg("Microphone permission denied. Please allow mic access.")
      } else if (err.name === "NotFoundError") {
        setErrorMsg("No microphone found on this device.")
      } else {
        setErrorMsg(err.message || "Could not start recording.")
      }
      setState("error")
    }
  }, [duration, onRecordingComplete])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop()
    }
    stopTimer()
  }, [])

  const clearRecording = useCallback(() => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    if (audioElRef.current) {
      audioElRef.current.pause()
      audioElRef.current.currentTime = 0
    }
    setAudioUrl(null)
    setDuration(0)
    setCurrentTime(0)
    setTotalDuration(0)
    setState("idle")
    setIsPlaying(false)
    onClear?.()
  }, [audioUrl, onClear])

  const togglePlayback = () => {
    if (!audioElRef.current || !audioUrl) return
    if (isPlaying) {
      audioElRef.current.pause()
    } else {
      audioElRef.current.play()
    }
  }

  // Seek handler — when user drags the track bar
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioElRef.current) return
    const newTime = parseFloat(e.target.value)
    audioElRef.current.currentTime = newTime
    setCurrentTime(newTime)
  }

  const progressPct =
    totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0

  // ── RENDER ──────────────────────────────────────────────
  return (
    <div className="space-y-2">
      <audio
        ref={audioElRef}
        src={audioUrl ?? undefined}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
        }}
        onTimeUpdate={(e) => {
          if (!isDragging) setCurrentTime(e.currentTarget.currentTime)
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration
          if (isFinite(d)) setTotalDuration(d)
        }}
        className="hidden"
      />

      {/* Main recorder panel */}
      <div
        className={`relative border rounded-xl p-4 transition-all overflow-hidden ${
          state === "recording"
            ? "border-red-400/60 bg-red-50/40"
            : state === "recorded"
              ? "border-accent/40 bg-accent/5"
              : state === "error"
                ? "border-destructive/40 bg-destructive/5"
                : "border-border bg-background/60 hover:border-accent/40"
        }`}
      >
        {/* Live wave during recording */}
        {state === "recording" && (
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  "radial-gradient(circle at 30% 50%, oklch(0.65 0.22 25 / 0.3), transparent 50%)",
              }}
            />
          </div>
        )}

        <div className="relative flex items-center gap-3">
          {/* State-dependent main control */}
          <AnimatePresence mode="wait">
            {state === "idle" && (
              <motion.button
                key="start"
                type="button"
                onClick={startRecording}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileTap={{ scale: 0.92 }}
                className="shrink-0 w-12 h-12 rounded-full bg-ink flex items-center justify-center hover:bg-ink-soft transition-colors group"
                aria-label="Start recording"
              >
                <Mic className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
              </motion.button>
            )}

            {state === "recording" && (
              <motion.button
                key="stop"
                type="button"
                onClick={stopRecording}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileTap={{ scale: 0.92 }}
                className="shrink-0 w-12 h-12 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors relative"
                aria-label="Stop recording"
              >
                {/* Pulsing ring */}
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-red-400"
                  animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                />
                <Square className="w-4 h-4 text-white fill-white" />
              </motion.button>
            )}

            {state === "recorded" && (
              <motion.button
                key="play"
                type="button"
                onClick={togglePlayback}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                whileTap={{ scale: 0.92 }}
                className="shrink-0 w-12 h-12 rounded-full bg-accent flex items-center justify-center hover:bg-accent/90 transition-colors"
                aria-label={isPlaying ? "Pause" : "Play recording"}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-ink" />
                ) : (
                  <Play className="w-5 h-5 text-ink ml-0.5" />
                )}
              </motion.button>
            )}

            {state === "error" && (
              <motion.div
                key="error"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="shrink-0 w-12 h-12 rounded-full bg-destructive/15 flex items-center justify-center"
              >
                <AlertCircle className="w-5 h-5 text-destructive" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Status text + waveform/timer */}
          <div className="flex-1 min-w-0">
            {state === "idle" && (
              <div>
                <div className="text-sm font-medium text-ink">
                  Record a voice note
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Tap the mic to describe your case in your own words
                </div>
              </div>
            )}

            {state === "recording" && (
              <div className="flex items-center gap-3">
                <motion.span
                  className="w-2.5 h-2.5 rounded-full bg-red-500"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                <span className="font-mono text-sm font-medium text-red-600 tabular-nums">
                  {formatTime(duration)}
                </span>
                <span className="text-[11px] text-red-500/80 uppercase tracking-wide">
                  Recording…
                </span>
                {/* Mini live wave */}
                <div className="flex items-center gap-[2px] ml-1">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="w-[2px] rounded-full bg-red-400"
                      animate={{ height: [4, 14, 6, 12, 4][i % 5] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        repeatType: "mirror",
                        delay: i * 0.05,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {state === "recorded" && (
              <div className="w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-muted-foreground">
                    {isPlaying ? "Playing…" : "Tap play to review, or re-record"}
                  </span>
                  <span className="font-mono text-[11px] text-ink-soft tabular-nums">
                    {formatTime(currentTime)} / {formatTime(totalDuration || duration)}
                  </span>
                </div>
              </div>
            )}

            {state === "error" && (
              <div>
                <div className="text-sm font-medium text-destructive">
                  Recording failed
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {errorMsg}
                </div>
              </div>
            )}
          </div>

          {/* Right-side action: re-record / retry */}
          {(state === "recorded" || state === "error") && (
            <button
              type="button"
              onClick={state === "error" ? startRecording : clearRecording}
              className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              aria-label={state === "error" ? "Retry" : "Re-record"}
              title={state === "error" ? "Retry" : "Re-record"}
            >
              {state === "error" ? (
                <Mic className="w-4 h-4" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Seekable track bar — appears only after recording is done */}
        {state === "recorded" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="relative mt-3 pt-3 border-t border-accent/15"
          >
            <div className="flex items-center gap-3">
              {/* Track bar */}
              <div className="relative flex-1 h-6 flex items-center group/track">
                {/* Track background */}
                <div className="absolute inset-x-0 h-1.5 rounded-full bg-ink/10" />
                {/* Track fill */}
                <div
                  className="absolute h-1.5 rounded-full bg-gradient-to-r from-accent/70 to-accent"
                  style={{ width: `${progressPct}%` }}
                />
                {/* Draggable thumb */}
                <div
                  className="absolute w-3.5 h-3.5 rounded-full bg-accent shadow-md ring-2 ring-background -translate-x-1/2 transition-transform group-hover/track:scale-110"
                  style={{ left: `${progressPct}%` }}
                />
                {/* Native range input (invisible, on top, for interaction) */}
                <input
                  type="range"
                  min={0}
                  max={totalDuration || duration || 0}
                  step={0.01}
                  value={currentTime}
                  onChange={handleSeek}
                  onPointerDown={() => setIsDragging(true)}
                  onPointerUp={() => setIsDragging(false)}
                  onPointerLeave={() => setIsDragging(false)}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  aria-label="Seek through recording"
                  suppressHydrationWarning
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Calendar as CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"

interface CustomDatePickerProps {
  value: string | null | undefined
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  error?: boolean
  id?: string
  name?: string
}

export function CustomDatePicker({
  value,
  onChange,
  placeholder = "dd/mm/yyyy",
  className,
  error,
  id,
  name,
}: CustomDatePickerProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Parse current value (dd/MM/yyyy) to Date object for the calendar
  const getSelectedDate = (): Date | undefined => {
    if (!value) return undefined
    const parts = value.split("/")
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10) - 1
      const year = parseInt(parts[2], 10)
      const d = new Date(year, month, day)
      if (!isNaN(d.getTime())) return d
    }
    return undefined
  }

  const selectedDate = getSelectedDate()

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node) &&
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [open])

  const handleSelect = useCallback(
    (date: Date | undefined) => {
      if (date) {
        const formatted = format(date, "dd/MM/yyyy")
        onChange(formatted)
        setOpen(false)
        triggerRef.current?.focus()
      }
    },
    [onChange],
  )

  return (
    <div className={cn("relative", className)}>
      {/* Hidden native input for form submission / RHF registration */}
      <input
        type="hidden"
        id={id}
        name={name}
        value={value ?? ""}
        readOnly
        suppressHydrationWarning
      />

      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-md border bg-background/60 px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          error
            ? "border-destructive"
            : "border-input hover:border-accent/40 hover:bg-accent/10 active:bg-accent/10 active:border-accent/60 focus:bg-accent/10 focus:border-accent/40",
          open && "border-ring ring-ring/50 ring-[3px]",
        )}
      >
        <span
          className={cn(
            "truncate text-left",
            !value && "text-muted-foreground",
          )}
        >
          {value || placeholder}
        </span>
        <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
      </button>

      {/* Calendar Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute left-0 right-auto top-[calc(100%+4px)] z-[100]",
              "rounded-md border border-border bg-popover text-popover-foreground shadow-premium",
              "p-1 origin-top-left",
            )}
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleSelect}
              disabled={(date) => {
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const tenDaysLater = new Date(today)
                tenDaysLater.setDate(today.getDate() + 10)
                return date < today || date >= tenDaysLater
              }}
              initialFocus
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

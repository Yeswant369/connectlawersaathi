"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface DropdownOption {
  value: string
  label: string
}

interface CustomDropdownProps {
  value: string
  onChange: (value: string) => void
  options: DropdownOption[]
  placeholder?: string
  className?: string
  error?: boolean
  id?: string
  name?: string
  disabledValues?: string[]
}

/**
 * Custom dropdown — bulletproof alternative to Radix Select.
 * - No portal, no z-index battles with backdrop-filter stacking contexts.
 * - Always renders inline within the form, options appear below the trigger.
 * - Same visual style as the shadcn Select.
 * - Closes on outside click, escape key, or option select.
 */
export function CustomDropdown({
  value,
  onChange,
  options,
  placeholder = "Select...",
  className,
  error,
  id,
  name,
  disabledValues,
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const selectedLabel = options.find((o) => o.value === value)?.label

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node) &&
        listRef.current &&
        !listRef.current.contains(e.target as Node)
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
    (val: string) => {
      onChange(val)
      setOpen(false)
      triggerRef.current?.focus()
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
        value={value}
        readOnly
        suppressHydrationWarning
      />

      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-2 rounded-md border bg-background/60 px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          error
            ? "border-destructive"
            : "border-input hover:border-accent/40 hover:bg-accent/10 active:border-accent/60 active:bg-accent/10 focus:bg-accent/10 focus:border-accent/40",
          open && "border-ring ring-ring/50 ring-[3px]",
        )}
      >
        <span
          className={cn(
            "truncate text-left",
            !selectedLabel && "text-muted-foreground",
          )}
        >
          {selectedLabel || placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/* Options list — renders inline, always visible when open */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={listRef}
            id={`${id}-listbox`}
            role="listbox"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute left-0 right-0 top-[calc(100%+4px)] z-[100]",
              "max-h-64 overflow-y-auto scroll-premium",
              "rounded-md border border-border bg-popover text-popover-foreground shadow-premium",
              "p-1 origin-top",
            )}
          >
            {options.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">
                No options available
              </div>
            ) : (
              options.map((opt) => {
                const isSelected = opt.value === value
                const isDisabled = disabledValues?.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    disabled={isDisabled}
                    aria-selected={isSelected}
                    onClick={() => !isDisabled && handleSelect(opt.value)}
                    className={cn(
                      "relative flex w-full cursor-pointer items-center gap-2 rounded-md py-2.5 pr-8 pl-4 text-left text-sm outline-none transition-colors",
                      isDisabled
                        ? "bg-red-500/15 text-red-600 dark:bg-red-950/30 dark:text-red-400 border border-red-500/20 cursor-not-allowed opacity-90"
                        : isSelected
                        ? "bg-accent text-accent-foreground font-semibold"
                        : "text-ink-soft hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground",
                    )}
                  >
                    <span className="flex-1 truncate">
                      {opt.label} {isDisabled && " (Booked)"}
                    </span>
                    {isSelected && !isDisabled && (
                      <span className="absolute right-2 flex size-4 items-center justify-center">
                        <Check className="size-4 text-accent-foreground" />
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState, useCallback } from "react"
import {
  LayoutDashboard,
  Users,
  Calendar,
  Phone,
  Activity,
  LogOut,
  ArrowLeft,
  TrendingUp,
  Clock,
  Mic,
  FileText,
  ChevronRight,
  Search,
  Filter,
  Loader2,
  Mail,
  MapPin,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { VoiceWave } from "@/components/site/ai-assistant-orb"
import { lawyerProfile } from "@/lib/lawyer-profile"
import { useViewStore } from "@/lib/view-store"
import { useToast } from "@/hooks/use-toast"

type Lead = {
  id: string
  dbId?: string
  name: string
  phone: string
  email: string
  city: string
  caseType: string
  caseDescription: string
  leadStatus: string
  appointmentStatus: string
  assignedLawyer: string
  createdAt: string
  appointments: Array<{
    id: string
    date: string
    time: string
    meetingType: string
    status: string
  }>
}

type Stats = {
  totalLeads: number
  newToday: number
  contacted: number
  converted: number
  todaysAppointments: number
}

type RecentCall = {
  id: string
  leadId: string | null
  provider: string
  status: string
  durationSec: number
  outcome: string | null
  createdAt: string
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "leads", label: "New Leads", icon: Users },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "calls", label: "AI Call Logs", icon: Phone },
  { id: "activity", label: "Recent Activity", icon: Activity },
] as const

type NavId = (typeof NAV_ITEMS)[number]["id"]

export function DashboardView() {
  const { setView } = useViewStore()
  const { toast } = useToast()
  const [nav, setNav] = useState<NavId>("overview")
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [calls, setCalls] = useState<RecentCall[]>([])
  const [todaysAppointments, setTodaysAppointments] = useState<
    Array<{ id: string; leadName: string; time: string; meetingType: string; status: string }>
  >([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  const session =
    typeof window !== "undefined"
      ? localStorage.getItem("lawyer-session") || ""
      : ""

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const headers = { Authorization: `Bearer ${session}` }
      const [leadsRes, statsRes] = await Promise.all([
        fetch("/api/dashboard/leads", { headers }),
        fetch("/api/dashboard/stats", { headers }),
      ])
      if (leadsRes.status === 401 || statsRes.status === 401) {
        toast({
          title: "Session expired",
          description: "Please sign in again.",
          variant: "destructive",
        })
        setView("login")
        return
      }
      const leadsJson = await leadsRes.json()
      const statsJson = await statsRes.json()
      setLeads(leadsJson.leads ?? [])
      setStats(statsJson.stats ?? null)
      setCalls(statsJson.recentCalls ?? [])
      setTodaysAppointments(statsJson.todaysAppointments ?? [])
    } catch (e) {
      toast({
        title: "Failed to load",
        description: String(e),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [session, setView, toast])

  useEffect(() => {
    if (!session) {
      setView("login")
      return
    }
    fetchAll()
  }, [session, fetchAll, setView])

  const logout = () => {
    localStorage.removeItem("lawyer-session")
    setView("home")
  }

  const filteredLeads = leads.filter((l) => {
    const matchSearch =
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search) ||
      l.caseType.toLowerCase().includes(search.toLowerCase())
    const matchStatus =
      statusFilter === "all" || l.leadStatus === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-40 glass-strong border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView("home")}
              className="text-xs text-muted-foreground hover:text-ink flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to site</span>
            </button>
            <div className="hidden sm:block w-px h-5 bg-border" />
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center">
                <LayoutDashboard className="w-3.5 h-3.5 text-accent" />
              </div>
              <span className="text-sm font-semibold text-ink">
                Lawyer Dashboard
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="gap-2"
              onClick={logout}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="glass rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto scroll-premium">
            {NAV_ITEMS.map((item) => {
              const active = nav === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setNav(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all whitespace-nowrap ${
                    active
                      ? "bg-ink text-background"
                      : "text-ink-soft hover:bg-accent/10 hover:text-ink"
                  }`}
                >
                  <item.icon
                    className={`w-4 h-4 ${active ? "text-accent" : ""}`}
                  />
                  <span>{item.label}</span>
                  {item.id === "leads" && stats && (
                    <Badge
                      variant="secondary"
                      className={`ml-auto text-[10px] h-5 ${
                        active
                          ? "bg-background/15 text-background"
                          : "bg-accent/15 text-accent"
                      }`}
                    >
                      {stats.totalLeads}
                    </Badge>
                  )}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="min-w-0">
          {loading ? (
            <div className="flex items-center justify-center py-32">
              <Loader2 className="w-6 h-6 animate-spin text-accent" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={nav}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                {nav === "overview" && (
                  <OverviewPanel
                    stats={stats}
                    todaysAppointments={todaysAppointments}
                    leads={leads}
                    calls={calls}
                  />
                )}
                {nav === "leads" && (
                  <LeadsPanel
                    leads={filteredLeads}
                    search={search}
                    setSearch={setSearch}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    onSelect={setSelectedLead}
                  />
                )}
                {nav === "appointments" && (
                  <AppointmentsPanel leads={leads} />
                )}
                {nav === "calls" && <CallsPanel calls={calls} leads={leads} />}
                {nav === "activity" && (
                  <ActivityPanel leads={leads} calls={calls} />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Lead detail drawer */}
      <AnimatePresence>
        {selectedLead && (
          <LeadDetailDrawer
            lead={selectedLead}
            onClose={() => setSelectedLead(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────────────────────── Overview Panel ───────────────────────── */
function OverviewPanel({
  stats,
  todaysAppointments,
  leads,
  calls,
}: {
  stats: Stats | null
  todaysAppointments: Array<{
    id: string
    leadName: string
    time: string
    meetingType: string
    status: string
  }>
  leads: Lead[]
  calls: RecentCall[]
}) {
  if (!stats) return null
  const cards = [
    {
      label: "Total Leads",
      value: stats.totalLeads,
      delta: "+12% wk",
      icon: Users,
      tone: "ink",
    },
    {
      label: "New Today",
      value: stats.newToday,
      delta: "live",
      icon: TrendingUp,
      tone: "emerald",
    },
    {
      label: "Contacted",
      value: stats.contacted,
      delta: "in pipeline",
      icon: Phone,
      tone: "amber",
    },
    {
      label: "Converted",
      value: stats.converted,
      delta: `${stats.totalLeads ? Math.round((stats.converted / stats.totalLeads) * 100) : 0}% rate`,
      icon: CheckCircle2,
      tone: "emerald",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl text-ink">
          Good day, {lawyerProfile.LAWYER_NAME.replace("Advocate ", "")}.
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Here&rsquo;s what&rsquo;s happening with your practice today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass rounded-2xl p-5 hover:shadow-premium transition-shadow"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                <c.icon className="w-4 h-4 text-accent" />
              </div>
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                {c.delta}
              </span>
            </div>
            <div className="font-serif-display text-3xl text-ink">
              {c.value}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Today + recent */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Today's consultations */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-ink flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent" />
              Today&rsquo;s Consultations
            </h3>
            <Badge variant="secondary" className="bg-accent/15 text-accent">
              {todaysAppointments.length}
            </Badge>
          </div>
          {todaysAppointments.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">
              No consultations scheduled for today.
            </div>
          ) : (
            <div className="space-y-2">
              {todaysAppointments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-background/60 hover:bg-accent/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-ink flex items-center justify-center text-accent text-xs font-semibold">
                      {a.time.split(" ")[0]}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-ink">
                        {a.leadName}
                      </div>
                      <div className="text-[11px] text-muted-foreground capitalize">
                        {a.meetingType} meeting
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10px] capitalize"
                  >
                    {a.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent AI calls */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-ink flex items-center gap-2">
              <Phone className="w-4 h-4 text-accent" />
              Recent AI Calls
            </h3>
            <VoiceWave bars={10} className="h-4 opacity-50" />
          </div>
          {calls.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-8">
              No AI calls yet. Calls will appear here automatically.
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto scroll-premium">
              {calls.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-background/60"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        c.status === "completed"
                          ? "bg-emerald-500"
                          : c.status === "failed"
                            ? "bg-red-500"
                            : "bg-amber-500 animate-pulse"
                      }`}
                    />
                    <div>
                      <div className="text-xs font-medium text-ink capitalize">
                        {c.provider} · {c.outcome ?? c.status}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(c.createdAt).toLocaleString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        · {Math.round(c.durationSec / 60)}m
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── Leads Panel ───────────────────────── */
function LeadsPanel({
  leads,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onSelect,
}: {
  leads: Lead[]
  search: string
  setSearch: (s: string) => void
  statusFilter: string
  setStatusFilter: (s: string) => void
  onSelect: (l: Lead) => void
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl text-ink">Leads</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {leads.length} lead(s) · click any row for full details
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search name, phone, case..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-8 w-56 bg-background/60 text-sm"
              suppressHydrationWarning
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-32 bg-background/60 text-sm">
              <Filter className="w-3 h-3 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        {leads.length === 0 ? (
          <div className="text-center py-16 text-sm text-muted-foreground">
            No leads yet. New consultations submitted on the site will appear
            here in real-time.
          </div>
        ) : (
          <div className="overflow-x-auto scroll-premium">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-accent/5">
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3">
                    Lead
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3 hidden md:table-cell">
                    Case Type
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3 hidden lg:table-cell">
                    City
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3">
                    Lead Status
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3 hidden sm:table-cell">
                    Appt
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium px-4 py-3">
                    Created
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => onSelect(l)}
                    className="border-b border-border last:border-0 hover:bg-accent/5 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-ink text-accent text-[10px] font-medium">
                            {l.name
                              .split(" ")
                              .map((w) => w[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-ink">{l.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {l.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-ink-soft">
                      {l.caseType}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-ink-soft">
                      {l.city}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.leadStatus} />
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <StatusBadge status={l.appointmentStatus ?? "pending"} />
                    </td>
                    <td className="px-4 py-3 text-[11px] text-muted-foreground">
                      {new Date(l.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

/* ───────────────────────── Appointments Panel ───────────────────────── */
function AppointmentsPanel({ leads }: { leads: Lead[] }) {
  const all = leads
    .flatMap((l) =>
      l.appointments.map((a) => ({ ...a, leadName: l.name, lead: l })),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif-display text-2xl text-ink">Appointments</h1>
        <p className="text-xs text-muted-foreground mt-1">
          {all.length} appointment(s) scheduled
        </p>
      </div>
      {all.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center text-sm text-muted-foreground">
          No appointments yet. Once leads confirm a slot via the AI assistant,
          appointments will appear here.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {all.map((a) => (
            <div key={a.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-accent" />
                </div>
                <StatusBadge status={a.status} />
              </div>
              <div className="font-serif-display text-lg text-ink">
                {a.leadName}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {new Date(a.date).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}{" "}
                · {a.time}
              </div>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-ink-soft capitalize">
                {a.meetingType === "phone" && <Phone className="w-3 h-3" />}
                {a.meetingType === "video" && <FileText className="w-3 h-3" />}
                {a.meetingType === "office" && <MapPin className="w-3 h-3" />}
                {a.meetingType} consultation
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Calls Panel ───────────────────────── */
function CallsPanel({
  calls,
  leads,
}: {
  calls: RecentCall[]
  leads: Lead[]
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif-display text-2xl text-ink">AI Call Logs</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Every call placed by {lawyerProfile.VOICE_AGENT.name} is logged with
          transcript &amp; outcome.
        </p>
      </div>
      {calls.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <VoiceWave bars={20} className="h-6 opacity-30 mb-4" />
          <p className="text-sm text-muted-foreground">
            No calls yet. Submit a test lead from the site to see logs appear
            here.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {calls.map((c) => {
            const lead = leads.find((l) => l.id === c.leadId || l.dbId === c.leadId)
            return (
              <div
                key={c.id}
                className="glass rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-ink flex items-center justify-center shrink-0">
                  <Mic className="w-4 h-4 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ink">
                      {lead?.name ?? "Unknown lead"}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-[10px] capitalize"
                    >
                      {c.provider}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(c.createdAt).toLocaleString("en-IN")} ·{" "}
                    {Math.round(c.durationSec / 60)}m {c.durationSec % 60}s
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.outcome === "booked" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : c.status === "failed" ? (
                    <AlertCircle className="w-4 h-4 text-red-500" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-500" />
                  )}
                  <span className="text-[11px] capitalize text-ink-soft">
                    {c.outcome ?? c.status}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Activity Panel ───────────────────────── */
function ActivityPanel({
  leads,
  calls,
}: {
  leads: Lead[]
  calls: RecentCall[]
}) {
  type Activity = {
    id: string
    type: "lead" | "call" | "appointment"
    text: string
    sub: string
    time: string
    icon: typeof Users
  }

  const activities: Activity[] = [
    ...leads.map<Activity>((l) => ({
      id: `lead-${l.id}`,
      type: "lead",
      text: `New lead: ${l.name}`,
      sub: `${l.caseType} · ${l.city}`,
      time: l.createdAt,
      icon: Users,
    })),
    ...calls.map<Activity>((c) => ({
      id: `call-${c.id}`,
      type: "call",
      text: `AI call ${c.outcome ?? c.status}`,
      sub: `${c.provider} · ${Math.round(c.durationSec / 60)}m`,
      time: c.createdAt,
      icon: Phone,
    })),
    ...leads.flatMap((l) =>
      l.appointments.map<Activity>((a) => ({
        id: `appt-${a.id}`,
        type: "appointment",
        text: `Appointment: ${l.name}`,
        sub: `${a.date} · ${a.time} · ${a.meetingType}`,
        time: a.date + "T00:00:00",
        icon: Calendar,
      })),
    ),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif-display text-2xl text-ink">Recent Activity</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Unified timeline of leads, calls and appointments.
        </p>
      </div>
      {activities.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center text-sm text-muted-foreground">
          Nothing here yet — submit a lead to start the activity feed.
        </div>
      ) : (
        <div className="glass rounded-2xl p-4">
          <div className="relative pl-8 space-y-3 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-border">
            {activities.slice(0, 30).map((a) => (
              <div key={a.id} className="relative">
                <div className="absolute -left-7 top-1.5 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center">
                  <a.icon className="w-3 h-3 text-accent" />
                </div>
                <div className="ml-2">
                  <div className="text-sm font-medium text-ink">{a.text}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {a.sub}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {new Date(a.time).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Lead Detail Drawer ───────────────────────── */
function LeadDetailDrawer({
  lead,
  onClose,
}: {
  lead: Lead
  onClose: () => void
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-ink/40 backdrop-blur-sm z-50"
      />
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        className="fixed right-0 top-0 bottom-0 w-full sm:w-[440px] bg-background border-l border-border z-50 overflow-y-auto scroll-premium"
      >
        <div className="sticky top-0 bg-background/95 backdrop-blur p-5 border-b border-border flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-ink text-accent">
                {lead.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-serif-display text-lg text-ink">
                {lead.name}
              </h3>
              <div className="text-[11px] text-muted-foreground">
                Lead ID: {lead.id.slice(0, 8)}
              </div>
            </div>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status badges */}
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={lead.leadStatus} />
            <StatusBadge status={lead.appointmentStatus ?? "pending"} />
          </div>

          {/* Contact */}
          <div className="glass rounded-xl p-4 space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Contact
            </div>
            <a
              href={`tel:${lead.phone}`}
              className="flex items-center gap-2 text-sm text-ink hover:text-accent transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-accent" />
              {lead.phone}
            </a>
            <a
              href={`mailto:${lead.email}`}
              className="flex items-center gap-2 text-sm text-ink hover:text-accent transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-accent" />
              {lead.email}
            </a>
            <div className="flex items-center gap-2 text-sm text-ink">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              {lead.city}
            </div>
          </div>

          {/* Case summary */}
          <div className="glass rounded-xl p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
              Case Summary
            </div>
            <div className="text-sm font-medium text-ink mb-2">
              {lead.caseType}
            </div>
            <p className="text-sm text-ink-soft leading-relaxed">
              {lead.caseDescription}
            </p>
          </div>

          {/* AI case summary placeholder */}
          <div className="glass rounded-xl p-4 border border-accent/20">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center">
                <Mic className="w-3.5 h-3.5 text-accent" />
              </div>
              <div>
                <div className="text-xs font-medium text-ink">
                  AI Intake Summary
                </div>
                <div className="text-[10px] text-muted-foreground">
                  by {lawyerProfile.VOICE_AGENT.name}
                </div>
              </div>
            </div>
            <VoiceWave bars={16} className="h-5 mb-3 opacity-60" />
            <p className="text-xs text-ink-soft leading-relaxed">
              {lead.leadStatus === "new"
                ? "AI intake call pending — Nyaya will reach out shortly to gather additional details and confirm a slot."
                : `Lead marked as ${lead.leadStatus}. Intake summary will be generated once the AI call completes.`}
            </p>
          </div>

          {/* Appointments */}
          {lead.appointments.length > 0 && (
            <div className="glass rounded-xl p-4">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                Appointments
              </div>
              <div className="space-y-2">
                {lead.appointments.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-background/60"
                  >
                    <div>
                      <div className="text-xs font-medium text-ink">
                        {new Date(a.date).toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        · {a.time}
                      </div>
                      <div className="text-[10px] text-muted-foreground capitalize">
                        {a.meetingType}
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-[10px] text-muted-foreground text-center">
            Created{" "}
            {new Date(lead.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </div>
        </div>
      </motion.div>
    </>
  )
}

/* ───────────────────────── Helpers ───────────────────────── */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string }> = {
    new: { bg: "bg-blue-100", text: "text-blue-700" },
    contacted: { bg: "bg-amber-100", text: "text-amber-700" },
    qualified: { bg: "bg-purple-100", text: "text-purple-700" },
    converted: { bg: "bg-emerald-100", text: "text-emerald-700" },
    lost: { bg: "bg-red-100", text: "text-red-700" },
    scheduled: { bg: "bg-emerald-100", text: "text-emerald-700" },
    pending: { bg: "bg-amber-100", text: "text-amber-700" },
    completed: { bg: "bg-emerald-100", text: "text-emerald-700" },
    cancelled: { bg: "bg-red-100", text: "text-red-700" },
    rescheduled: { bg: "bg-amber-100", text: "text-amber-700" },
  }
  const tone = map[status] ?? { bg: "bg-muted", text: "text-muted-foreground" }
  return (
    <span
      className={`px-2 py-0.5 rounded-md text-[10px] font-medium capitalize ${tone.bg} ${tone.text}`}
    >
      {status}
    </span>
  )
}

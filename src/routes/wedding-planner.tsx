import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import {
  Heart,
  MapPin,
  Users,
  Calendar,
  DollarSign,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Crown,
  Lock,
  Loader2,
} from 'lucide-react'

export const Route = createFileRoute('/wedding-planner')({
  component: WeddingPlanner,
})

// ─── Types ────────────────────────────────────────────────────────────────────

interface BudgetBreakdownItem {
  category: string
  estimated_cost: number
  percentage: number
  notes: string
}

interface VendorItem {
  name: string
  type: string
  estimated_cost: number
  notes: string
}

interface DayOfEvent {
  time: string
  event: string
}

interface TimelineMonth {
  months: number
  tasks: string[]
}

interface TimelineWeek {
  weeks: number
  tasks: string[]
}

interface ChecklistItem {
  task: string
  due_by: string
  priority: 'high' | 'medium' | 'low'
  completed: boolean
}

interface ChecklistCategory {
  category: string
  items: ChecklistItem[]
}

interface WeddingPlan {
  budget_planning: {
    total_budget: number
    currency: string
    breakdown: BudgetBreakdownItem[]
    cost_saving_tips: string[]
  }
  vendor_recommendations: {
    venue: VendorItem[]
    catering: VendorItem[]
    photography: VendorItem[]
    decoration: VendorItem[]
    entertainment: VendorItem[]
    other: VendorItem[]
  }
  timeline_planning: {
    months_before: TimelineMonth[]
    weeks_before: TimelineWeek[]
    day_of: DayOfEvent[]
  }
  invitation_generator: {
    formal_invitation_text: string
    rsvp_details: string
    digital_invitation_caption: string
    save_the_date_text: string
  }
  checklist_automation: {
    categories: ChecklistCategory[]
  }
}

interface ApiResponse {
  upgrade_required: boolean
  message?: string
  generations_used?: number
  generations_limit?: number
  plan?: string
  wedding_plan?: WeddingPlan
  error?: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WEDDING_TYPES = ['Hindu', 'Christian', 'Muslim', 'Sikh', 'Buddhist', 'Civil', 'Destination', 'Fusion', 'Other']
const FOOD_TYPES = ['Pure Vegetarian', 'Non-Vegetarian', 'Mixed', 'Vegan', 'Jain']
const THEMES = [
  'Traditional',
  'Royal / Regal',
  'Rustic',
  'Floral',
  'Minimalist',
  'Boho',
  'Beach / Tropical',
  'Garden',
  'Contemporary',
  'Vintage',
]
const FUNCTION_OPTIONS = [
  'Engagement',
  'Haldi',
  'Mehndi',
  'Sangeet',
  'Wedding Ceremony',
  'Reception',
  'Cocktail Party',
  'Bridal Shower',
  'Bachelorette',
]
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD']

function getOrCreateClientId(): string {
  const key = 'wedding_planner_client_id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}

// ─── Main Component ───────────────────────────────────────────────────────────

function WeddingPlanner() {
  const [plan, setPlan] = useState<'basic' | 'pro'>('basic')
  const [form, setForm] = useState({
    coupleNames: '',
    weddingType: 'Hindu',
    location: '',
    guestCount: 100,
    totalBudget: 500000,
    currency: 'INR',
    weddingDate: '',
    functions: ['Wedding Ceremony', 'Reception'] as string[],
    themePreference: 'Traditional',
    foodType: 'Pure Vegetarian',
    specialRequirements: '',
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ApiResponse | null>(null)
  const [generationsUsed, setGenerationsUsed] = useState(0)
  const [activeTab, setActiveTab] = useState<
    'budget' | 'vendors' | 'timeline' | 'invitations' | 'checklist'
  >('budget')

  useEffect(() => {
    // Load persisted generations count
    const stored = localStorage.getItem('wedding_generations_used')
    if (stored) setGenerationsUsed(parseInt(stored, 10))
  }, [])

  function toggleFunction(fn: string) {
    setForm((prev) => ({
      ...prev,
      functions: prev.functions.includes(fn)
        ? prev.functions.filter((f) => f !== fn)
        : [...prev.functions, fn],
    }))
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    const clientId = getOrCreateClientId()

    try {
      const res = await fetch('/api/wedding-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          plan,
          weddingDetails: form,
        }),
      })
      const data: ApiResponse = await res.json()
      setResult(data)
      if (!data.upgrade_required && data.generations_used !== undefined) {
        setGenerationsUsed(data.generations_used)
        localStorage.setItem('wedding_generations_used', String(data.generations_used))
      }
    } catch {
      setResult({ upgrade_required: false, error: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <section className="py-16 px-4 border-b text-center">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="text-rose-500" size={28} />
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">Wedding Planner AI</h1>
            <Heart className="text-rose-500" size={28} />
          </div>
          <p className="text-lg max-w-xl mx-auto mb-8">
            Generate a complete, personalised wedding plan in seconds — budget breakdown, vendor
            recommendations, timeline, invitations, and checklists.
          </p>
          {/* Plan Selector */}
          <div className="inline-flex rounded-xl border overflow-hidden">
            <button
              onClick={() => setPlan('basic')}
              className={`px-6 py-3 font-semibold text-sm transition-colors ${
                plan === 'basic' ? 'bg-foreground text-background' : 'bg-background'
              }`}
            >
              Basic — Free
            </button>
            <button
              onClick={() => setPlan('pro')}
              className={`px-6 py-3 font-semibold text-sm flex items-center gap-2 transition-colors ${
                plan === 'pro' ? 'bg-foreground text-background' : 'bg-background'
              }`}
            >
              <Crown size={15} />
              Pro — ₹799 one-time
            </button>
          </div>
          {plan === 'basic' && (
            <p className="mt-3 text-sm opacity-60">
              {3 - generationsUsed > 0
                ? `${3 - generationsUsed} free generation${3 - generationsUsed === 1 ? '' : 's'} remaining`
                : 'No free generations remaining — upgrade to Pro'}
            </p>
          )}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 mt-10 grid lg:grid-cols-2 gap-10">
        {/* Form */}
        <form onSubmit={handleGenerate} className="space-y-6">
          <FormSection title="Couple Details" icon={<Heart size={18} />}>
            <Field label="Couple Names">
              <input
                required
                placeholder="e.g. Priya & Arjun"
                value={form.coupleNames}
                onChange={(e) => setForm({ ...form, coupleNames: e.target.value })}
                className="input"
              />
            </Field>
            <Field label="Wedding Date">
              <input
                required
                type="date"
                value={form.weddingDate}
                onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
                className="input"
              />
            </Field>
            <Field label="Wedding Type">
              <select
                value={form.weddingType}
                onChange={(e) => setForm({ ...form, weddingType: e.target.value })}
                className="input"
              >
                {WEDDING_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
          </FormSection>

          <FormSection title="Venue & Guests" icon={<MapPin size={18} />}>
            <Field label="Location / City">
              <input
                required
                placeholder="e.g. Mumbai, Maharashtra"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input"
              />
            </Field>
            <Field label="Expected Guest Count">
              <input
                required
                type="number"
                min={1}
                value={form.guestCount}
                onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
                className="input"
              />
            </Field>
          </FormSection>

          <FormSection title="Budget" icon={<DollarSign size={18} />}>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Total Budget">
                <input
                  required
                  type="number"
                  min={1}
                  value={form.totalBudget}
                  onChange={(e) => setForm({ ...form, totalBudget: Number(e.target.value) })}
                  className="input"
                />
              </Field>
              <Field label="Currency">
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="input"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
          </FormSection>

          <FormSection title="Preferences" icon={<Sparkles size={18} />}>
            <Field label="Theme">
              <select
                value={form.themePreference}
                onChange={(e) => setForm({ ...form, themePreference: e.target.value })}
                className="input"
              >
                {THEMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Food Type">
              <select
                value={form.foodType}
                onChange={(e) => setForm({ ...form, foodType: e.target.value })}
                className="input"
              >
                {FOOD_TYPES.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </Field>
          </FormSection>

          <FormSection title="Functions / Events" icon={<Calendar size={18} />}>
            <div className="flex flex-wrap gap-2">
              {FUNCTION_OPTIONS.map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => toggleFunction(fn)}
                  className={`px-3 py-1.5 rounded-full border text-sm font-medium transition-colors ${
                    form.functions.includes(fn) ? 'bg-foreground text-background' : ''
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>
          </FormSection>

          <FormSection title="Special Requirements" icon={<Users size={18} />}>
            <textarea
              rows={3}
              placeholder="Any dietary restrictions, accessibility needs, special cultural customs…"
              value={form.specialRequirements}
              onChange={(e) => setForm({ ...form, specialRequirements: e.target.value })}
              className="input resize-none"
            />
          </FormSection>

          <button
            type="submit"
            disabled={loading || form.functions.length === 0}
            className="w-full py-3 rounded-xl border-2 font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generating your wedding plan…
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Wedding Plan
              </>
            )}
          </button>
        </form>

        {/* Results */}
        <div className="lg:sticky lg:top-6 self-start">
          {!result && !loading && (
            <div className="rounded-2xl border p-10 text-center opacity-50">
              <Heart size={40} className="mx-auto mb-4" />
              <p className="font-semibold">Your personalised wedding plan will appear here</p>
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border p-10 text-center">
              <Loader2 size={40} className="mx-auto mb-4 animate-spin" />
              <p className="font-semibold">Crafting your perfect wedding plan…</p>
              <p className="text-sm opacity-60 mt-2">This may take a few seconds</p>
            </div>
          )}

          {result?.error && (
            <div className="rounded-2xl border border-red-400 p-6 text-red-500">
              <p className="font-semibold">Something went wrong</p>
              <p className="text-sm mt-1">{result.error}</p>
            </div>
          )}

          {result?.upgrade_required && (
            <div className="rounded-2xl border-2 p-8 text-center">
              <Lock size={40} className="mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">Upgrade to Pro</h3>
              <p className="mb-6 opacity-70">{result.message}</p>
              <div className="rounded-xl border p-6 mb-6 text-left space-y-2">
                <p className="font-semibold text-lg">Pro Plan — ₹799</p>
                <p className="text-sm opacity-60">One-time payment · Lifetime access</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {['Unlimited wedding plan generations', 'Priority AI processing', 'Full JSON export', 'All future features'].map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => setPlan('pro')}
                className="w-full py-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2"
              >
                <Crown size={18} /> Switch to Pro
              </button>
            </div>
          )}

          {result?.wedding_plan && (
            <WeddingPlanResult
              weddingPlan={result.wedding_plan}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              generationsUsed={result.generations_used}
              generationsLimit={result.generations_limit}
              plan={result.plan}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Result Viewer ────────────────────────────────────────────────────────────

function WeddingPlanResult({
  weddingPlan,
  activeTab,
  setActiveTab,
  generationsUsed,
  generationsLimit,
  plan,
}: {
  weddingPlan: WeddingPlan
  activeTab: string
  setActiveTab: (t: 'budget' | 'vendors' | 'timeline' | 'invitations' | 'checklist') => void
  generationsUsed?: number
  generationsLimit?: number
  plan?: string
}) {
  const tabs = [
    { id: 'budget', label: 'Budget' },
    { id: 'vendors', label: 'Vendors' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'invitations', label: 'Invitations' },
    { id: 'checklist', label: 'Checklist' },
  ] as const

  return (
    <div className="rounded-2xl border overflow-hidden">
      {plan === 'basic' && generationsUsed !== undefined && generationsLimit !== undefined && (
        <div className="px-4 py-2 text-xs text-center border-b opacity-60">
          {generationsUsed}/{generationsLimit} free generations used
        </div>
      )}
      <div className="flex border-b overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-r last:border-r-0 transition-colors ${
              activeTab === tab.id ? 'bg-foreground text-background' : ''
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="p-5 max-h-[600px] overflow-y-auto space-y-4">
        {activeTab === 'budget' && <BudgetTab data={weddingPlan.budget_planning} />}
        {activeTab === 'vendors' && <VendorsTab data={weddingPlan.vendor_recommendations} />}
        {activeTab === 'timeline' && <TimelineTab data={weddingPlan.timeline_planning} />}
        {activeTab === 'invitations' && <InvitationsTab data={weddingPlan.invitation_generator} />}
        {activeTab === 'checklist' && <ChecklistTab data={weddingPlan.checklist_automation} />}
      </div>
    </div>
  )
}

// ─── Budget Tab ───────────────────────────────────────────────────────────────

function BudgetTab({ data }: { data: WeddingPlan['budget_planning'] }) {
  return (
    <div className="space-y-4">
      <p className="font-bold text-lg">
        Total: {data.currency} {data.total_budget?.toLocaleString()}
      </p>
      <div className="space-y-2">
        {data.breakdown?.map((item) => (
          <div key={item.category} className="rounded-lg border p-3">
            <div className="flex justify-between items-start mb-1">
              <span className="font-semibold text-sm">{item.category}</span>
              <span className="text-sm font-mono">
                {data.currency} {item.estimated_cost?.toLocaleString()} ({item.percentage}%)
              </span>
            </div>
            <div className="w-full bg-black/10 rounded-full h-1.5 mb-1">
              <div className="h-1.5 rounded-full bg-foreground" style={{ width: `${Math.min(item.percentage, 100)}%` }} />
            </div>
            <p className="text-xs opacity-60">{item.notes}</p>
          </div>
        ))}
      </div>
      {data.cost_saving_tips?.length > 0 && (
        <div className="rounded-lg border p-4">
          <p className="font-semibold mb-2 text-sm">Cost-saving Tips</p>
          <ul className="space-y-1">
            {data.cost_saving_tips.map((tip, i) => (
              <li key={i} className="text-sm flex gap-2">
                <span className="opacity-40 shrink-0">•</span> {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// ─── Vendors Tab ──────────────────────────────────────────────────────────────

function VendorsTab({ data }: { data: WeddingPlan['vendor_recommendations'] }) {
  const [open, setOpen] = useState<string | null>('venue')
  const sections = Object.entries(data).filter(([, items]) => items?.length > 0)

  return (
    <div className="space-y-2">
      {sections.map(([category, items]) => (
        <div key={category} className="border rounded-lg overflow-hidden">
          <button
            onClick={() => setOpen(open === category ? null : category)}
            className="w-full flex items-center justify-between px-4 py-3 font-semibold text-sm capitalize"
          >
            {category}
            {open === category ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {open === category && (
            <div className="border-t divide-y">
              {(items as VendorItem[]).map((v, i) => (
                <div key={i} className="px-4 py-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-sm">{v.name}</p>
                      <p className="text-xs opacity-60">{v.type}</p>
                    </div>
                    <p className="text-sm font-mono">{v.estimated_cost?.toLocaleString()}</p>
                  </div>
                  <p className="text-xs mt-1 opacity-60">{v.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Timeline Tab ─────────────────────────────────────────────────────────────

function TimelineTab({ data }: { data: WeddingPlan['timeline_planning'] }) {
  return (
    <div className="space-y-4">
      {data.months_before?.length > 0 && (
        <div>
          <p className="font-semibold text-sm mb-2">Months Before</p>
          <div className="space-y-2">
            {data.months_before.map((m, i) => (
              <div key={i} className="border rounded-lg p-3">
                <p className="font-semibold text-sm mb-1">{m.months} months before</p>
                <ul className="space-y-1">
                  {m.tasks.map((t, j) => (
                    <li key={j} className="text-xs flex gap-2">
                      <span className="opacity-40 shrink-0">•</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.weeks_before?.length > 0 && (
        <div>
          <p className="font-semibold text-sm mb-2">Weeks Before</p>
          <div className="space-y-2">
            {data.weeks_before.map((w, i) => (
              <div key={i} className="border rounded-lg p-3">
                <p className="font-semibold text-sm mb-1">{w.weeks} week{w.weeks !== 1 ? 's' : ''} before</p>
                <ul className="space-y-1">
                  {w.tasks.map((t, j) => (
                    <li key={j} className="text-xs flex gap-2">
                      <span className="opacity-40 shrink-0">•</span> {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.day_of?.length > 0 && (
        <div>
          <p className="font-semibold text-sm mb-2">Day-of Schedule</p>
          <div className="space-y-1">
            {data.day_of.map((e, i) => (
              <div key={i} className="flex gap-4 text-sm border rounded-lg px-3 py-2">
                <span className="font-mono opacity-60 shrink-0 w-16">{e.time}</span>
                <span>{e.event}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Invitations Tab ──────────────────────────────────────────────────────────

function InvitationsTab({ data }: { data: WeddingPlan['invitation_generator'] }) {
  function copy(text: string) {
    navigator.clipboard.writeText(text)
  }

  const cards = [
    { label: 'Formal Invitation', text: data.formal_invitation_text },
    { label: 'RSVP Details', text: data.rsvp_details },
    { label: 'Digital Caption', text: data.digital_invitation_caption },
    { label: 'Save the Date', text: data.save_the_date_text },
  ]

  return (
    <div className="space-y-4">
      {cards.map(({ label, text }) => (
        <div key={label} className="border rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <p className="font-semibold text-sm">{label}</p>
            <button onClick={() => copy(text)} className="text-xs border rounded px-2 py-1">
              Copy
            </button>
          </div>
          <p className="text-sm whitespace-pre-wrap opacity-80 leading-relaxed">{text}</p>
        </div>
      ))}
    </div>
  )
}

// ─── Checklist Tab ────────────────────────────────────────────────────────────

function ChecklistTab({ data }: { data: WeddingPlan['checklist_automation'] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set())

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const priorityColor: Record<string, string> = {
    high: 'text-red-500',
    medium: 'text-yellow-500',
    low: 'text-green-500',
  }

  return (
    <div className="space-y-4">
      {data.categories?.map((cat) => (
        <div key={cat.category} className="border rounded-lg overflow-hidden">
          <p className="px-4 py-2 font-semibold text-sm border-b bg-black/5">{cat.category}</p>
          <ul className="divide-y">
            {cat.items.map((item, i) => {
              const id = `${cat.category}-${i}`
              return (
                <li
                  key={id}
                  onClick={() => toggle(id)}
                  className="flex items-start gap-3 px-4 py-2 cursor-pointer hover:bg-black/5 transition-colors"
                >
                  {checked.has(id) ? (
                    <CheckCircle2 size={16} className="mt-0.5 text-green-500 shrink-0" />
                  ) : (
                    <Circle size={16} className="mt-0.5 shrink-0 opacity-40" />
                  )}
                  <div className="flex-1">
                    <p className={`text-sm ${checked.has(id) ? 'line-through opacity-50' : ''}`}>
                      {item.task}
                    </p>
                    <p className="text-xs opacity-50">{item.due_by}</p>
                  </div>
                  <span className={`text-xs font-semibold capitalize ${priorityColor[item.priority] ?? ''}`}>
                    {item.priority}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function FormSection({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2 font-semibold">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</label>
      {children}
    </div>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { Heart, Sparkles, ListChecks, CalendarDays, Mail, ArrowRight, Crown } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-semibold mb-4 tracking-wide uppercase text-sm">
            AI-Powered Wedding Planning
          </p>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6">
            Plan your perfect{' '}
            <span className="inline-flex items-center gap-2">
              wedding <Heart className="text-rose-500" size={48} />
            </span>
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10">
            Generate a complete, personalised wedding plan in seconds — including budget breakdown,
            vendor recommendations, timeline, invitations, and automated checklists.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/wedding-planner"
              className="inline-flex items-center gap-2 px-8 py-3 border-2 font-semibold rounded-lg"
            >
              Start Planning Free <ArrowRight size={18} />
            </Link>
            <a href="#pricing" className="px-8 py-3 border font-semibold rounded-lg">
              View Pricing
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 border-t">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Everything for your big day
          </h2>
          <p className="text-center mb-14 max-w-xl mx-auto">
            Our AI wedding planner handles every detail so you can focus on what matters most.
          </p>
          <div className="grid md:grid-cols-2 gap-8">
            <FeatureCard
              icon={<Sparkles size={28} />}
              title="Budget Planning"
              description="Get a detailed budget breakdown with category-wise estimates, percentage allocation, and personalised cost-saving tips."
            />
            <FeatureCard
              icon={<Heart size={28} />}
              title="Vendor Recommendations"
              description="Receive curated venue, catering, photography, decoration, and entertainment suggestions tailored to your location and budget."
            />
            <FeatureCard
              icon={<CalendarDays size={28} />}
              title="Timeline Planning"
              description="A month-by-month and week-by-week schedule, plus a complete day-of itinerary to keep everything on track."
            />
            <FeatureCard
              icon={<Mail size={28} />}
              title="Invitation Generator"
              description="Instantly generate formal invitations, save-the-date messages, RSVP details, and digital captions ready to copy and share."
            />
            <FeatureCard
              icon={<ListChecks size={28} />}
              title="Checklist Automation"
              description="Auto-generated, categorised checklists with priority levels and due dates — check off tasks as you complete them."
            />
            <FeatureCard
              icon={<Crown size={28} />}
              title="Multi-Function Support"
              description="Plan Haldi, Mehndi, Sangeet, Engagement, Ceremony, Reception and more — all in a single plan generation."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 border-t">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Simple, honest pricing
          </h2>
          <p className="text-center mb-14 max-w-xl mx-auto">
            Start for free and upgrade when you need unlimited plans.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <PricingCard
              name="Basic"
              price="Free"
              description="Perfect for getting started."
              features={[
                '3 wedding plan generations',
                'All planning sections',
                'JSON export',
                'No credit card required',
              ]}
            />
            <PricingCard
              name="Pro"
              price="₹799"
              subtitle="one-time payment"
              description="Unlimited planning for your special day."
              features={[
                'Unlimited generations',
                'Lifetime access',
                'Priority AI processing',
                'All future features included',
              ]}
              highlighted
            />
          </div>
          <div className="text-center mt-10">
            <Link
              to="/wedding-planner"
              className="inline-flex items-center gap-2 px-8 py-3 border-2 font-bold rounded-lg"
            >
              <Sparkles size={18} /> Start Planning
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10 px-4 text-center text-sm opacity-60">
        &copy; 2026 Wedding Planner AI. All rights reserved.
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="p-6 rounded-xl border">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="leading-relaxed">{description}</p>
    </div>
  )
}

function PricingCard({
  name,
  price,
  subtitle,
  description,
  features,
  highlighted,
}: {
  name: string
  price: string
  subtitle?: string
  description: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div className={`p-6 rounded-xl border flex flex-col ${highlighted ? 'border-2' : ''}`}>
      <h3 className="text-lg font-semibold mb-1">{name}</h3>
      <p className="text-3xl font-bold mb-0.5">{price}</p>
      {subtitle && <p className="text-xs opacity-50 mb-2">{subtitle}</p>}
      <p className="text-sm mb-6">{description}</p>
      <ul className="space-y-2 text-sm flex-1">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <span>&#10003;</span> {f}
          </li>
        ))}
      </ul>
      <Link
        to="/wedding-planner"
        className="mt-6 w-full py-2 rounded-lg border font-semibold text-center block"
      >
        {highlighted ? 'Get Pro' : 'Start Free'}
      </Link>
    </div>
  )
}

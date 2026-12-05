import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Mail, MapPin, ShieldCheck, Info, Send } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-wider text-electric-600">About FixlyPM</span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
        Your Home. Our Priority.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600">
        FixlyPM is an on-demand home services booking platform demonstration designed around the
        immediacy and clarity of modern dispatch apps. Households can browse essential repair
        categories, compare sample worker profiles, book a service in steps, and follow simulated
        job progress in real time through shared frontend state.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card-base p-6">
          <ShieldCheck className="h-6 w-6 text-electric-600" />
          <h2 className="mt-3 text-lg font-bold text-navy-900">Customer Experience</h2>
          <p className="mt-2 text-sm text-slate-600">
            Browse 10 home service categories, filter professionals by sample rating and estimated
            charge, and track bookings from Pending to Completed.
          </p>
        </div>
        <div className="card-base p-6">
          <Info className="h-6 w-6 text-electric-600" />
          <h2 className="mt-3 text-lg font-bold text-navy-900">Worker Empowerment</h2>
          <p className="mt-2 text-sm text-slate-600">
            Dedicated worker portal with online/offline availability, single-claim request handling,
            stepwise status progression, and sample earnings analytics.
          </p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <strong>Demo Architecture Notice:</strong> This application runs entirely in the browser
        using React Context and LocalStorage. Cross-device synchronization, real identity
        verification, payment processing, and live GPS tracking require a future backend integration.
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/customer/book-service" className="btn-primary">
          Try Booking Flow
        </Link>
        <Link to="/worker/register" className="btn-secondary">
          Explore Worker Onboarding
        </Link>
      </div>
    </div>
  )
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return
    setSubmitted(true)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
        Demo Support Desk
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900">Contact FixlyPM</h1>
      <p className="mt-2 text-sm text-slate-600">
        Placeholder support form for the frontend demo. No external messages or emails are sent.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="card-base p-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-electric-600" />
              <div>
                <h2 className="text-sm font-bold text-navy-900">Demo Email</h2>
                <p className="text-sm text-slate-600">demo-support@fixlypm.example</p>
              </div>
            </div>
          </div>
          <div className="card-base p-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-electric-600" />
              <div>
                <h2 className="text-sm font-bold text-navy-900">Sample Service Areas</h2>
                <p className="text-sm text-slate-600">
                  Indiranagar, Koramangala, HSR Layout, Whitefield, Jayanagar (Demo Data)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card-base p-6 lg:col-span-7">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-3 text-lg font-bold text-navy-900">Demo Inquiry Recorded</h2>
              <p className="mt-1 text-sm text-slate-600">
                Thank you, {form.name}. This is a simulated confirmation in the frontend demo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setForm({ name: '', email: '', message: '' })
                }}
                className="btn-secondary mt-5"
              >
                Send Another Demo Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@example.com"
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can our demo team help?"
                  className="input-base"
                />
              </div>
              <button type="submit" className="btn-primary">
                <Send className="h-4 w-4" />
                Submit Demo Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-navy-900">Privacy Policy (Demo Notice)</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        FixlyPM is currently a frontend-only demonstration application. All demo booking records,
        sample customer/worker profiles, and availability toggles are stored locally in your own
        browser via LocalStorage. No passwords are saved in LocalStorage, and no personal data is
        transmitted to external servers.
      </p>
    </div>
  )
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-navy-900">Terms &amp; Conditions (Demo Notice)</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        All services, worker profiles, verification badges, ratings, earnings figures, and prices
        displayed on FixlyPM are sample mock data created for product demonstration. No real
        dispatches, background checks, or financial transactions occur in this frontend version.
      </p>
    </div>
  )
}

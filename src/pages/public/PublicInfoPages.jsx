import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Mail, MapPin, ShieldCheck, Info, Send } from 'lucide-react'

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
        About FixlyPM
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
        Your Home. Our Priority.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        FixlyPM is an on-demand home services booking platform built for speed, clarity, and trust.
        Households can browse essential repair categories, compare verified professionals, book a
        service in simple steps, share live GPS coordinates if enabled, and close jobs securely with
        a 4-digit Completion OTP.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="card-base p-6">
          <ShieldCheck className="h-6 w-6 text-electric-600" />
          <h2 className="mt-3 text-lg font-bold text-navy-900 dark:text-white">
            Customer Experience
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Browse 10 home service categories, filter professionals by rating and pricing, and track
            bookings from Pending to OTP-verified Completion.
          </p>
        </div>
        <div className="card-base p-6">
          <Info className="h-6 w-6 text-electric-600" />
          <h2 className="mt-3 text-lg font-bold text-navy-900 dark:text-white">
            Worker Empowerment
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Dedicated worker portal with online/offline availability, multi-service access,
            single-claim request handling, stepwise status progression, and earnings analytics.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/customer/book-service" className="btn-primary">
          Book a Service
        </Link>
        <Link to="/worker/register" className="btn-secondary">
          Join as a Worker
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
      <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
        Customer Support
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">
        Contact FixlyPM
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Have questions about a booking or worker registration? Reach out to our support team.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="card-base p-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-electric-600" />
              <div>
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Support Email</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">support@fixlypm.com</p>
              </div>
            </div>
          </div>
          <div className="card-base p-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-electric-600" />
              <div>
                <h2 className="text-sm font-bold text-navy-900 dark:text-white">Service Areas</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Serving residential neighborhoods across supported city zones.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card-base p-6 lg:col-span-7">
          {submitted ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
              <h2 className="mt-3 text-lg font-bold text-navy-900 dark:text-white">
                Message Received
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Thank you, {form.name}. Our support desk has logged your inquiry.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setForm({ name: '', email: '', message: '' })
                }}
                className="btn-secondary mt-5"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Full Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Email
                </label>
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
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can our support team help?"
                  className="input-base"
                />
              </div>
              <button type="submit" className="btn-primary">
                <Send className="h-4 w-4" />
                Submit Inquiry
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
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        FixlyPM collects only the information needed to schedule and fulfill home service bookings:
        your name, email, mobile number, service address, and optional browser GPS coordinates when
        you enable Live Location Tracking. Your data is protected by authenticated access controls
        and is never sold to third parties.
      </p>
    </div>
  )
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-navy-900 dark:text-white">
        Terms &amp; Conditions
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Customers and service professionals agree to provide accurate contact and address details
        for service bookings. Estimated charges shown during booking serve as starting service
        estimates; final service completion requires verification via the customer&apos;s 4-digit
        Completion OTP.
      </p>
    </div>
  )
}

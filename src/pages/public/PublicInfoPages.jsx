import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldCheck,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  PhoneCall,
  LifeBuoy,
  HelpCircle,
  ChevronDown,
  Copy,
  ExternalLink,
  AlertTriangle,
  Lock,
  FileText,
  Eye,
  Trash2,
  Scale,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import {
  SUPPORT_CONFIG,
  SUPPORT_ISSUE_CATEGORIES,
  buildSupportMailtoUrl,
} from '../../config/supportConfig'

const HELP_FAQS = [
  {
    q: 'How do I report a booking issue or contact FixlyPM support?',
    a: `Fill out the Issue & Email Enquiry form on this page or email ${SUPPORT_CONFIG.email} directly with your Booking ID (e.g. FXP-123456). Every submitted form generates a Support Ticket ID and prepares an email directly to our support team.`,
  },
  {
    q: 'How does the 4-digit Completion OTP protect me?',
    a: 'Every booking creates a private 4-digit Completion OTP visible only in your Customer Booking view. Share this code with the technician strictly after the repair is completed, tested, and matches your agreed on-site inspection quote.',
  },
  {
    q: 'Why is GPS autofill not detecting my street automatically?',
    a: 'Allow browser location permission for FixlyPM and tap "Detect Live GPS" again. If network timeouts occur, type your house number, street, and neighborhood manually in the Address field — bookings save both manual addresses and GPS coordinates.',
  },
  {
    q: 'Workers: Why am I not seeing incoming customer job requests?',
    a: 'Ensure your Online status toggle in the top header is active, your Work Location matches your local area, and you have enabled the relevant services (or Select All Services) inside Pro Profile → Services.',
  },
  {
    q: 'How are workers verified before visiting my home?',
    a: 'Technicians can upload their Government ID and trade certificates during registration. Admins inspect those documents in the Verification Queue and mark qualified professionals with a Verified badge.',
  },
  {
    q: 'How can I delete my FixlyPM account or uploaded documents/photos?',
    a: `Submit an enquiry here selecting "Privacy Policy / Data Deletion Request" or email ${SUPPORT_CONFIG.email} from your registered email address. Verified deletion requests are processed within 7 business days.`,
  },
]

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700 dark:bg-electric-500/15 dark:text-electric-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          About FixlyPM
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
          Trusted Local Maintenance — Fast, Fair, and Built for Real Households
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          FixlyPM connects residents and property managers with local electricians, plumbers, AC
          technicians, carpenters, painters, appliance specialists, and water purifier experts — with
          voice-note accessibility, photo diagnostics, live GPS dispatch, and OTP-verified job
          completion.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            title: 'ID-Verified Technicians',
            desc: 'Technicians submit Government ID & trade certificates for admin review so households know who is arriving at their door.',
          },
          {
            title: 'Voice, Photo & Inspection Quotes',
            desc: 'Describe issues via typing, photos, or short voice notes. Final pricing is transparently confirmed after on-site inspection.',
          },
          {
            title: '4-Digit Completion OTP',
            desc: 'Jobs only close when the customer verifies the repair and shares their unique 4-digit OTP — backed by 30-day workmanship support.',
          },
        ].map((item) => (
          <div key={item.title} className="card-base p-6">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/customer/services" className="btn-primary text-sm">
          Explore Services
        </Link>
        <Link to="/worker/register" className="btn-secondary text-sm">
          Register as a Technician
        </Link>
        <Link to="/contact" className="btn-ghost border border-slate-200 text-sm dark:border-navy-700">
          <LifeBuoy className="h-4 w-4" />
          Help & Contact Support
        </Link>
      </div>
    </div>
  )
}

export function ContactPage() {
  const { currentUser, userRole } = useAuth()
  const { submitSupportInquiry } = useBooking()

  const defaultRole =
    userRole === 'worker' ? 'Worker' : userRole === 'customer' ? 'Customer' : 'Customer'

  const [form, setForm] = useState({
    role: defaultRole,
    category: SUPPORT_ISSUE_CATEGORIES[0],
    bookingCode: '',
    fullName: currentUser?.name || '',
    email: currentUser?.email || '',
    mobile: currentUser?.mobile || '',
    subject: '',
    message: '',
    openEmailClient: true,
    acceptedPolicy: true,
  })
  const [openFaqIdx, setOpenFaqIdx] = useState(0)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [copiedTicket, setCopiedTicket] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address so support can reply.')
      return
    }
    if (form.subject.trim().length < 3) {
      setError('Please enter a brief subject for your issue or enquiry.')
      return
    }
    if (form.message.trim().length < 10) {
      setError('Please describe your issue or question in at least 10 characters.')
      return
    }
    if (!form.acceptedPolicy) {
      setError('Please confirm the Privacy Policy & Terms notice to submit your enquiry.')
      return
    }

    setSubmitting(true)
    const res = await submitSupportInquiry({
      userId: currentUser?.id || null,
      userRole: form.role.toLowerCase(),
      fullName: form.fullName,
      email: form.email,
      mobile: form.mobile,
      category: form.category,
      bookingCode: form.bookingCode,
      subject: form.subject,
      message: form.message,
    })
    setSubmitting(false)

    if (!res.ok) {
      setError(res.error || 'Could not submit enquiry. Please try emailing directly.')
      return
    }

    const mailtoUrl = buildSupportMailtoUrl({
      ticketCode: res.inquiry.ticketCode,
      name: res.inquiry.fullName,
      email: res.inquiry.email,
      mobile: res.inquiry.mobile,
      role: form.role,
      category: res.inquiry.category,
      bookingCode: res.inquiry.bookingCode,
      subject: res.inquiry.subject,
      message: res.inquiry.message,
    })

    setResult({
      inquiry: res.inquiry,
      persistedRemote: res.persistedRemote,
      mailtoUrl,
    })

    if (form.openEmailClient) {
      window.location.href = mailtoUrl
    }
  }

  const handleCopyTicket = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedTicket(true)
      setTimeout(() => setCopiedTicket(false), 2000)
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700 dark:bg-electric-500/15 dark:text-electric-300">
          <LifeBuoy className="h-3.5 w-3.5" />
          Help Center & Support
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
          Help, Contact Information & Issue Enquiry
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
          Facing a booking, OTP, GPS autofill, worker verification, or privacy issue? Check quick
          answers below or send an issue enquiry directly via email to{' '}
          <a
            href={`mailto:${SUPPORT_CONFIG.email}`}
            className="font-semibold text-electric-600 underline decoration-electric-400/50 underline-offset-2 hover:text-electric-700 dark:text-electric-400"
          >
            {SUPPORT_CONFIG.email}
          </a>
          .
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <a
          href={`mailto:${SUPPORT_CONFIG.email}`}
          className="card-base group p-5 transition-colors hover:border-electric-400 dark:hover:border-electric-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-50 text-electric-600 dark:bg-electric-500/15 dark:text-electric-400">
            <Mail className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Email Support
          </p>
          <p className="mt-1 text-sm font-bold text-navy-900 group-hover:text-electric-600 dark:text-white dark:group-hover:text-electric-400">
            {SUPPORT_CONFIG.email}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {SUPPORT_CONFIG.responseSla}
          </p>
        </a>

        <div className="card-base p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Clock className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Support Hours
          </p>
          <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
            8:00 AM – 9:00 PM IST
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Open 7 days a week (Mon–Sun)
          </p>
        </div>

        <a
          href={`tel:${SUPPORT_CONFIG.emergencyNumber}`}
          className="card-base group p-5 transition-colors hover:border-rose-400 dark:hover:border-rose-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <PhoneCall className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Safety Emergency
          </p>
          <p className="mt-1 text-sm font-bold text-navy-900 group-hover:text-rose-600 dark:text-white dark:group-hover:text-rose-400">
            Dial {SUPPORT_CONFIG.emergencyNumber} (Emergency)
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            For fire, gas leak, or immediate safety risk
          </p>
        </a>

        <div className="card-base p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <MapPin className="h-5 w-5" />
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Service Coverage
          </p>
          <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
            Hyper-Local City Zones
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            <Link to="/privacy" className="text-electric-600 hover:underline dark:text-electric-400">
              Privacy Policy
            </Link>{' '}
            •{' '}
            <Link to="/terms" className="text-electric-600 hover:underline dark:text-electric-400">
              Terms
            </Link>
          </p>
        </div>
      </div>

      {/* Main Two-Column Section: FAQ & Email Enquiry Form */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: FAQs */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card-base p-6">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-electric-600 dark:text-electric-400" />
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Quick troubleshooting for customers and technicians.
            </p>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-navy-800">
              {HELP_FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx
                return (
                  <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="flex w-full items-start justify-between gap-2 text-left text-sm font-semibold text-navy-900 hover:text-electric-600 dark:text-slate-100 dark:hover:text-electric-400"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-electric-600' : 'text-slate-400'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card-base bg-navy-950 p-6 text-slate-100 dark:bg-navy-900">
            <h3 className="text-sm font-bold text-white">Need Privacy or Data Deletion Help?</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Review how FixlyPM handles GPS location, uploaded photos, voice notes, and worker ID
              verification documents, or send a direct deletion request.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/privacy"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Lock className="h-3.5 w-3.5" />
                Read Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <FileText className="h-3.5 w-3.5" />
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>

        {/* Right: Issue Enquiry & Email Dispatch Form */}
        <div className="card-base p-6 sm:p-8 lg:col-span-7">
          {result ? (
            <div className="py-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-navy-900 dark:text-white">
                Support Ticket Created & Ready to Email
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Your enquiry has been logged for our team
                {result.persistedRemote ? ' in the Support Inbox' : ' locally'}. Click below if
                your email client did not open automatically to send your copy to{' '}
                <span className="font-semibold">{SUPPORT_CONFIG.email}</span>.
              </p>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-navy-700 dark:bg-navy-800/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Ticket Reference
                    </p>
                    <p className="text-base font-extrabold text-navy-900 dark:text-white">
                      {result.inquiry.ticketCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyTicket(result.inquiry.ticketCode)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-100 dark:border-navy-600 dark:bg-navy-900 dark:text-slate-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedTicket ? 'Copied!' : 'Copy Ticket ID'}
                  </button>
                </div>
                <div className="mt-3 grid gap-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold">Category:</span> {result.inquiry.category}
                  </p>
                  <p>
                    <span className="font-semibold">Reply To:</span> {result.inquiry.email}
                  </p>
                  {result.inquiry.bookingCode && (
                    <p>
                      <span className="font-semibold">Booking ID:</span> {result.inquiry.bookingCode}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold">Subject:</span> {result.inquiry.subject}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a href={result.mailtoUrl} className="btn-primary text-sm">
                  <Mail className="h-4 w-4" />
                  Send via Email App ({SUPPORT_CONFIG.email})
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null)
                    setForm((prev) => ({
                      ...prev,
                      bookingCode: '',
                      subject: '',
                      message: '',
                    }))
                  }}
                  className="btn-secondary text-sm"
                >
                  Submit Another Issue
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                  Report an Issue or Send Email Enquiry
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Log a ticket into FixlyPM Support Inbox and launch a pre-filled email to{' '}
                  <span className="font-semibold text-navy-700 dark:text-slate-200">
                    {SUPPORT_CONFIG.email}
                  </span>
                  .
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    I am a
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="input-base"
                  >
                    <option value="Customer">Customer / Homeowner</option>
                    <option value="Worker">Worker / Technician</option>
                    <option value="Visitor">Visitor / Business Partner</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Issue Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-base"
                  >
                    {SUPPORT_ISSUE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Your full name"
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-base"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Mobile Number (Optional)
                  </label>
                  <input
                    type="tel"
                    maxLength={15}
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="10-digit mobile for callback"
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Booking / Job ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.bookingCode}
                    onChange={(e) => setForm({ ...form, bookingCode: e.target.value })}
                    placeholder="e.g. FXP-688563"
                    className="input-base"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Short summary of your issue or enquiry"
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                  Describe Your Issue / Enquiry
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share what happened, your city/neighborhood, error text, or booking details..."
                  className="input-base"
                />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-navy-700 dark:bg-navy-800/40">
                <label className="flex cursor-pointer items-center gap-2 text-navy-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.openEmailClient}
                    onChange={(e) => setForm({ ...form, openEmailClient: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                  />
                  <span>
                    Also open my email app addressed to{' '}
                    <strong>{SUPPORT_CONFIG.email}</strong> after creating the ticket
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2 text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.acceptedPolicy}
                    onChange={(e) => setForm({ ...form, acceptedPolicy: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                  />
                  <span>
                    I consent to FixlyPM processing this enquiry according to the{' '}
                    <Link
                      to="/privacy"
                      className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
                    >
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link
                      to="/terms"
                      className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
                    >
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full py-2.5 text-sm sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting Enquiry...' : 'Submit Issue Enquiry'}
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
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-6 dark:border-navy-800">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700 dark:bg-electric-500/15 dark:text-electric-300">
            <Lock className="h-3.5 w-3.5" />
            Privacy & Data Protection
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-navy-900 dark:text-white">
            FixlyPM Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Effective & Last Updated: {SUPPORT_CONFIG.privacyUpdatedDate}
          </p>
        </div>
        <Link to="/contact" className="btn-secondary text-xs">
          <Mail className="h-3.5 w-3.5" />
          Data Privacy Enquiry
        </Link>
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section className="card-base p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
            <Eye className="h-4 w-4 text-electric-600 dark:text-electric-400" />
            1. Information We Collect
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Account & Contact Profile:</strong> Full name, email address, and 10-digit
              mobile number collected when registering as a Customer or Technician.
            </li>
            <li>
              <strong>Service Location & On-Demand GPS:</strong> Saved residential/work addresses
              and optional live GPS coordinates (captured strictly when you tap Auto-Detect GPS or
              enable live location tracking in Settings).
            </li>
            <li>
              <strong>Diagnostic Media & Accessibility Notes:</strong> Optional before-repair
              photos, worker completion photos, and short audio/voice notes recorded to describe a
              problem clearly.
            </li>
            <li>
              <strong>Technician Identity & Trade Documents:</strong> Government ID proofs and
              trade/skill certificates uploaded by technicians for Admin safety verification.
            </li>
            <li>
              <strong>Support & Issue Enquiries:</strong> Ticket reference, category, optional
              Booking ID, and message text submitted via our Help & Contact page.
            </li>
          </ul>
        </section>

        <section className="card-base p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            2. How We Use & Protect Your Data
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Match household service bookings with available nearby technicians in the selected
              trade and service area.
            </li>
            <li>
              Display before-repair photos and voice notes to technicians so they arrive prepared
              with the right tools and safety gear.
            </li>
            <li>
              Verify job handover with a private <strong>4-digit Completion OTP</strong> generated
              strictly for the customer and verified upon repair completion.
            </li>
            <li>
              Protect records using Supabase Authentication and Row-Level Security (RLS) so users
              only view data authorized for their role (Customer, Assigned Worker, or Admin).
            </li>
            <li>
              FixlyPM <strong>never sells personal contact details, photos, or location</strong> to
              third-party advertisers or marketing brokers.
            </li>
          </ul>
        </section>

        <section className="card-base p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
            <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            3. Third-Party Services & Address Lookup
          </h2>
          <p className="mt-2">
            When you click Auto-Detect GPS, FixlyPM queries reverse-geocoding services (OpenStreetMap
            Nominatim, BigDataCloud, or IP city fallback if GPS is unavailable) solely to convert
            coordinates into a human-readable street or neighborhood name. Database storage, user
            authentication, and real-time dispatch run on Supabase infrastructure.
          </p>
        </section>

        <section className="card-base p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
            <Trash2 className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            4. Your Controls, Retention & Data Deletion
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              You can pause or disable live GPS tracking anytime inside{' '}
              <strong>Portal Settings</strong>, and revoke browser GPS permission in browser settings.
            </li>
            <li>
              You may request access, correction, or complete deletion of your account, uploaded
              ID documents, voice notes, or photos by emailing{' '}
              <a
                href={`mailto:${SUPPORT_CONFIG.email}?subject=${encodeURIComponent(
                  '[FixlyPM Privacy] Data Deletion Request'
                )}`}
                className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
              >
                {SUPPORT_CONFIG.email}
              </a>{' '}
              or submitting a{' '}
              <Link to="/contact" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
                Support Enquiry
              </Link>
              .
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-6 dark:border-navy-800">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-50 px-3 py-1 text-xs font-bold text-electric-700 dark:bg-electric-500/15 dark:text-electric-300">
            <Scale className="h-3.5 w-3.5" />
            User & Technician Agreement
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-navy-900 dark:text-white">
            FixlyPM Terms & Conditions
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Effective Date: {SUPPORT_CONFIG.privacyUpdatedDate}
          </p>
        </div>
        <Link to="/contact" className="btn-secondary text-xs">
          <LifeBuoy className="h-3.5 w-3.5" />
          Report Dispute / Support
        </Link>
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <section className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            1. Platform Role & Local Dispatch
          </h2>
          <p className="mt-2">
            FixlyPM operates as a digital marketplace connecting homeowners and facility managers with
            independent verified local maintenance technicians. By creating an account or booking a
            service, you agree to provide accurate contact details, service location, and truthful
            job descriptions.
          </p>
        </section>

        <section className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            2. Inspection Quotes & Transparent Billing
          </h2>
          <p className="mt-2">
            Starting prices displayed across service cards are indicative visit estimates. Final
            repair charges (including spare parts and labor) must be agreed mutually after physical
            on-site inspection before repair work proceeds.
          </p>
        </section>

        <section className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            3. Mandatory 4-Digit Completion OTP & 30-Day Support
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Customers receive a private <strong>4-digit Completion OTP</strong> per booking. Share
              the OTP with the technician only after inspecting the completed repair and verifying
              safety.
            </li>
            <li>
              Completed services qualify for 30-day workmanship support review. Report recurring
              issues within 30 days through{' '}
              <Link to="/contact" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
                Help & Support
              </Link>{' '}
              with your Booking ID and photo evidence.
            </li>
          </ul>
        </section>

        <section className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            4. Technician Conduct & Identity Verification
          </h2>
          <p className="mt-2">
            Technicians must maintain accurate service areas, submit authentic Government ID and
            trade certificates, refrain from off-platform harassment, and follow safe electrical,
            plumbing, and ladder practices. Falsified documents or misconduct will result in
            immediate account suspension.
          </p>
        </section>

        <section className="card-base border-rose-200/80 bg-rose-50/50 p-6 dark:border-rose-500/20 dark:bg-rose-500/5">
          <h2 className="flex items-center gap-2 text-base font-bold text-rose-800 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4" />
            5. Safety & Emergency Disclaimer
          </h2>
          <p className="mt-2 text-rose-900/90 dark:text-rose-200/90">
            FixlyPM is not an emergency response agency. For active fire, severe gas leaks, exposed
            high-voltage hazards, or life-threatening incidents, evacuate immediately and dial{' '}
            <strong>{SUPPORT_CONFIG.emergencyNumber}</strong> before scheduling maintenance.
          </p>
        </section>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Questions about these Terms? Contact{' '}
          <a
            href={`mailto:${SUPPORT_CONFIG.email}`}
            className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
          >
            {SUPPORT_CONFIG.email}
          </a>{' '}
          or read our{' '}
          <Link to="/privacy" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Shield,
  Users,
  Briefcase,
  ClipboardList,
  Activity,
  Plus,
  AlertCircle,
  CheckCircle2,
  Power,
  Image as ImageIcon,
  ShieldCheck,
  XCircle,
  Mail,
  LifeBuoy,
} from 'lucide-react'
import { PhotoViewerModal } from '../../components/common/PhotoViewerModal'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { FixlyLogo } from '../../components/common/FixlyLogo'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatCurrency, formatDate } from '../../utils/formatters'

export function AdminLoginPage() {
  const { loginAdminDemo, isSupabaseConfigured } = useAuth()
  const { theme } = usePreferences()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [passcode, setPasscode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await loginAdminDemo({ email, passcode })
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate('/admin/dashboard', { replace: true })
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-surface-subtle px-4 py-12 dark:bg-navy-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={theme !== 'dark'} />
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900 dark:text-white">
            Admin Console Access
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Sign in with your administrator credentials to manage FixlyPM operations.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Admin Email
              </label>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@fixlypm.com"
                className="input-base"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter password"
                className="input-base"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-navy w-full">
              <Shield className="h-4 w-4" />
              {submitting ? 'Signing In...' : isSupabaseConfigured ? 'Open Admin Console' : 'Sign In to Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export function AdminDashboardPage() {
  const {
    customers,
    workers,
    bookings,
    services,
    supportInquiries = [],
    toggleWorkerAvailability,
    updateWorkerProfile,
    addServiceCategory,
    updateSupportInquiryStatus,
  } = useBooking()

  const [tab, setTab] = useState('bookings')
  const [photoModal, setPhotoModal] = useState(null)
  const [rejectNotes, setRejectNotes] = useState({})
  const [newService, setNewService] = useState({
    name: '',
    shortDescription: '',
    demoStartingPrice: '399',
  })
  const [serviceMsg, setServiceMsg] = useState('')

  const activeBookingsCount = bookings.filter(
    (b) => !['Completed', 'Cancelled'].includes(b.bookingStatus)
  ).length

  const handleAddService = async (e) => {
    e.preventDefault()
    if (!newService.name.trim() || !newService.shortDescription.trim()) return
    await addServiceCategory(newService)
    setServiceMsg(`Added "${newService.name.trim()}" to service categories.`)
    setNewService({ name: '', shortDescription: '', demoStartingPrice: '399' })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          FixlyPM Operations Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Centralized view of customers, workers, bookings, and service categories.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-base p-5">
          <Users className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {customers.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Customers</p>
        </div>
        <div className="card-base p-5">
          <Briefcase className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {workers.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Workers</p>
        </div>
        <div className="card-base p-5">
          <ClipboardList className="h-5 w-5 text-navy-800 dark:text-electric-400" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {bookings.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Bookings</p>
        </div>
        <div className="card-base p-5">
          <Activity className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {activeBookingsCount}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Bookings</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-navy-800">
        {[
          { id: 'bookings', label: `Bookings (${bookings.length})` },
          { id: 'workers', label: `Workers (${workers.length})` },
          { id: 'customers', label: `Customers (${customers.length})` },
          { id: 'services', label: `Services (${services.length})` },
          { id: 'support', label: `Support Inbox (${supportInquiries.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              tab === item.id
                ? 'bg-navy-900 text-white dark:bg-electric-600'
                : 'bg-white text-slate-600 hover:bg-surface-muted dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Bookings Management */}
      {tab === 'bookings' && (
        <div className="card-base overflow-x-auto p-6">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-navy-700 dark:text-slate-400">
                <th className="pb-3 font-semibold">Booking ID</th>
                <th className="pb-3 font-semibold">Service</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Area &amp; Date</th>
                <th className="pb-3 font-semibold">Est. Total</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
              {bookings.map((b) => (
                <tr key={b.bookingId}>
                  <td className="py-3 font-mono text-xs font-bold text-navy-900 dark:text-white">
                    {b.bookingId}
                  </td>
                  <td className="py-3 font-semibold text-navy-900 dark:text-white">
                    {b.serviceName}
                  </td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{b.customerName}</td>
                  <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                    {b.address?.area} • {formatDate(b.scheduledDate)}
                  </td>
                  <td className="py-3 font-bold text-navy-900 dark:text-white">
                    {b.estimatedPrice > 0 ? formatCurrency(b.estimatedPrice) : 'On-Site Quote'}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={b.bookingStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Workers Management */}
      {tab === 'workers' && (
        <div className="card-base overflow-x-auto p-6">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-navy-700 dark:text-slate-400">
                <th className="pb-3 font-semibold">Worker</th>
                <th className="pb-3 font-semibold">Profession</th>
                <th className="pb-3 font-semibold">Location</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">ID &amp; Docs</th>
                <th className="pb-3 font-semibold">Verification</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
              {workers.map((w) => {
                const status = w.verificationStatus || (w.demoVerified ? 'verified' : 'pending')
                return (
                <tr key={w.id}>
                  <td className="py-3 font-bold text-navy-900 dark:text-white">{w.name}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{w.profession}</td>
                  <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                    {w.serviceArea || '—'}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        w.isOnline
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-400'
                      }`}
                    >
                      {w.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </td>
                  <td className="space-y-1 py-3 text-xs">
                    {w.idProofDataUrl ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoModal({
                            src: w.idProofDataUrl,
                            title: `Govt ID — ${w.name}`,
                            fileName: w.idProofName || 'id-proof.jpg',
                          })
                        }
                        className="inline-flex items-center gap-1 font-bold text-electric-600 hover:underline dark:text-electric-400"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        View Govt ID
                      </button>
                    ) : (
                      <span className="text-slate-400">No ID uploaded</span>
                    )}
                    {w.tradeCertDataUrl && (
                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoModal({
                              src: w.tradeCertDataUrl,
                              title: `Trade Certificate — ${w.name}`,
                              fileName: w.tradeCertName || 'trade-cert.jpg',
                            })
                          }
                          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          View Certificate
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="py-3 text-xs font-semibold">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 ${
                        status === 'verified'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : status === 'rejected'
                            ? 'bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                      }`}
                    >
                      {status === 'verified'
                        ? 'ID Verified Pro'
                        : status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Review'}
                    </span>
                  </td>
                  <td className="space-y-1.5 py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleWorkerAvailability(w.id)}
                        className="btn-secondary px-2.5 py-1 text-xs"
                      >
                        <Power className="h-3 w-3" />
                        Toggle Online
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateWorkerProfile(w.id, {
                            demoVerified: true,
                            verificationStatus: 'verified',
                            verificationNotes: '',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <ShieldCheck className="h-3 w-3" />
                        Approve Pro
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateWorkerProfile(w.id, {
                            demoVerified: false,
                            verificationStatus: 'rejected',
                            verificationNotes:
                              rejectNotes[w.id]?.trim() ||
                              'Please upload a clearer Government ID photo.',
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100 dark:bg-red-500/15 dark:text-red-300"
                      >
                        <XCircle className="h-3 w-3" />
                        Reject
                      </button>
                    </div>
                    <input
                      type="text"
                      value={rejectNotes[w.id] || ''}
                      onChange={(e) =>
                        setRejectNotes((prev) => ({ ...prev, [w.id]: e.target.value }))
                      }
                      placeholder="Optional rejection reason..."
                      className="w-48 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-navy-700 dark:bg-navy-950"
                    />
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Customers Management */}
      {tab === 'customers' && (
        <div className="card-base overflow-x-auto p-6">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-navy-700 dark:text-slate-400">
                <th className="pb-3 font-semibold">Customer ID</th>
                <th className="pb-3 font-semibold">Name</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Mobile</th>
                <th className="pb-3 font-semibold">Area</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {c.id}
                  </td>
                  <td className="py-3 font-bold text-navy-900 dark:text-white">{c.name}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{c.email}</td>
                  <td className="py-3 text-slate-600 dark:text-slate-300">{c.mobile}</td>
                  <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                    {c.address?.area || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Service Category Management */}
      {tab === 'services' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-base p-6 lg:col-span-5">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Add Service Category
            </h2>
            {serviceMsg && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {serviceMsg}
              </div>
            )}
            <form onSubmit={handleAddService} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={newService.name}
                  onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                  placeholder="e.g. Solar Panel Cleaning"
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={newService.shortDescription}
                  onChange={(e) =>
                    setNewService({ ...newService, shortDescription: e.target.value })
                  }
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                  Starting Price (₹)
                </label>
                <input
                  type="number"
                  min="99"
                  required
                  value={newService.demoStartingPrice}
                  onChange={(e) =>
                    setNewService({ ...newService, demoStartingPrice: e.target.value })
                  }
                  className="input-base"
                />
              </div>
              <button type="submit" className="btn-primary w-full text-xs">
                <Plus className="h-4 w-4" />
                Add Category
              </button>
            </form>
          </div>

          <div className="card-base p-6 lg:col-span-7">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Configured Categories ({services.length})
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-navy-800">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{s.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.shortDescription}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-electric-700 dark:text-electric-400">
                    {formatCurrency(s.demoStartingPrice)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="card-base p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-navy-900 dark:text-white">
                <LifeBuoy className="h-4 w-4 text-electric-600 dark:text-electric-400" />
                User & Worker Support Enquiries ({supportInquiries.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Review reported issues, reply via email, and update resolution status.
              </p>
            </div>
          </div>

          {supportInquiries.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-navy-700 dark:text-slate-400">
              No support enquiries submitted yet.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {supportInquiries.map((item) => (
                <div
                  key={item.ticketCode || item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-navy-800 dark:bg-navy-900/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-white dark:bg-electric-600">
                          {item.ticketCode}
                        </span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold capitalize text-navy-800 dark:bg-navy-800 dark:text-slate-200">
                          {item.userRole}
                        </span>
                        <span className="rounded-full bg-electric-50 px-2 py-0.5 text-[11px] font-semibold text-electric-700 dark:bg-electric-500/15 dark:text-electric-300">
                          {item.category}
                        </span>
                        {item.bookingCode && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            Booking: {item.bookingCode}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
                        {item.subject}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        From <strong>{item.fullName}</strong> ({item.email}
                        {item.mobile ? ` • ${item.mobile}` : ''}) • {formatDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          updateSupportInquiryStatus(item.ticketCode, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-white"
                      >
                        <option value="Open">Open</option>
                        <option value="In Review">In Review</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <a
                        href={`mailto:${item.email}?subject=${encodeURIComponent(
                          `Re: [${item.ticketCode}] ${item.subject}`
                        )}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-electric-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-electric-700"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Reply Email
                      </a>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700 dark:bg-navy-950 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
    </div>
  )
}

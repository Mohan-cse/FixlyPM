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
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { FixlyLogo } from '../../components/common/FixlyLogo'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatCurrency, formatDate } from '../../utils/formatters'

export function AdminLoginPage() {
  const { loginAdminDemo, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState(isSupabaseConfigured ? '' : 'admin@fixlypm.demo')
  const [passcode, setPasscode] = useState(isSupabaseConfigured ? '' : 'fixly-admin-demo')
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
    <div className="flex min-h-[80vh] items-center justify-center bg-surface-subtle px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" />
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Admin Demo Access</h1>
          <p className="mt-1 text-sm text-slate-600">
            Separate demo administrator sign-in to inspect mock platform metrics.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                Demo Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-base"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                Demo Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="input-base"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-navy w-full">
              <Shield className="h-4 w-4" />
              {submitting ? 'Signing In...' : isSupabaseConfigured ? 'Open Admin Console' : 'Open Demo Admin Console'}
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
    toggleWorkerAvailability,
    updateWorkerProfile,
    addServiceCategory,
  } = useBooking()

  const [tab, setTab] = useState('bookings')
  const [newService, setNewService] = useState({
    name: '',
    shortDescription: '',
    demoStartingPrice: '399',
  })
  const [serviceMsg, setServiceMsg] = useState('')

  const activeBookingsCount = bookings.filter(
    (b) => !['Completed', 'Cancelled'].includes(b.bookingStatus)
  ).length

  const handleAddService = (e) => {
    e.preventDefault()
    if (!newService.name.trim() || !newService.shortDescription.trim()) return
    addServiceCategory(newService)
    setServiceMsg(`Added "${newService.name.trim()}" to demo service categories.`)
    setNewService({ name: '', shortDescription: '', demoStartingPrice: '399' })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">FixlyPM Admin Overview (Mock Data)</h1>
        <p className="mt-1 text-sm text-slate-600">
          Centralized view of demo customers, workers, bookings, and service categories.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-base p-5">
          <Users className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{customers.length}</p>
          <p className="text-xs font-medium text-slate-500">Total Customers</p>
        </div>
        <div className="card-base p-5">
          <Briefcase className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{workers.length}</p>
          <p className="text-xs font-medium text-slate-500">Total Workers</p>
        </div>
        <div className="card-base p-5">
          <ClipboardList className="h-5 w-5 text-navy-800" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{bookings.length}</p>
          <p className="text-xs font-medium text-slate-500">Total Bookings</p>
        </div>
        <div className="card-base p-5">
          <Activity className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{activeBookingsCount}</p>
          <p className="text-xs font-medium text-slate-500">Active Bookings</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'bookings', label: `Bookings (${bookings.length})` },
          { id: 'workers', label: `Workers (${workers.length})` },
          { id: 'customers', label: `Customers (${customers.length})` },
          { id: 'services', label: `Services (${services.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              tab === item.id
                ? 'bg-navy-900 text-white'
                : 'bg-white text-slate-600 hover:bg-surface-muted'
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
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Booking ID</th>
                <th className="pb-3 font-semibold">Service</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Area &amp; Date</th>
                <th className="pb-3 font-semibold">Est. Total</th>
                <th className="pb-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.bookingId}>
                  <td className="py-3 font-mono text-xs font-bold text-navy-900">{b.bookingId}</td>
                  <td className="py-3 font-semibold text-navy-900">{b.serviceName}</td>
                  <td className="py-3 text-slate-600">{b.customerName}</td>
                  <td className="py-3 text-xs text-slate-500">
                    {b.address?.area} • {formatDate(b.scheduledDate)}
                  </td>
                  <td className="py-3 font-bold text-navy-900">
                    {formatCurrency(b.estimatedPrice)}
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
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Worker</th>
                <th className="pb-3 font-semibold">Profession</th>
                <th className="pb-3 font-semibold">Area</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Demo Verification</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workers.map((w) => (
                <tr key={w.id}>
                  <td className="py-3 font-bold text-navy-900">{w.name}</td>
                  <td className="py-3 text-slate-600">{w.profession}</td>
                  <td className="py-3 text-xs text-slate-500">{w.serviceArea}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        w.isOnline
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {w.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </td>
                  <td className="py-3 text-xs font-semibold text-electric-700">
                    {w.demoVerified ? 'Demo Verified' : 'Unverified'}
                  </td>
                  <td className="py-3 text-right space-x-2">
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
                        updateWorkerProfile(w.id, { demoVerified: !w.demoVerified })
                      }
                      className="btn-secondary px-2.5 py-1 text-xs"
                    >
                      Toggle Badge
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Customers Management */}
      {tab === 'customers' && (
        <div className="card-base overflow-x-auto p-6">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="pb-3 font-semibold">Customer ID</th>
                <th className="pb-3 font-semibold">Name</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Mobile</th>
                <th className="pb-3 font-semibold">Area</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 font-mono text-xs text-slate-500">{c.id}</td>
                  <td className="py-3 font-bold text-navy-900">{c.name}</td>
                  <td className="py-3 text-slate-600">{c.email}</td>
                  <td className="py-3 text-slate-600">{c.mobile}</td>
                  <td className="py-3 text-xs text-slate-500">{c.address?.area || '—'}</td>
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
            <h2 className="text-base font-bold text-navy-900">Add Demo Service Category</h2>
            {serviceMsg && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {serviceMsg}
              </div>
            )}
            <form onSubmit={handleAddService} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy-800">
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
                <label className="mb-1 block text-xs font-semibold text-navy-800">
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
                <label className="mb-1 block text-xs font-semibold text-navy-800">
                  Demo Starting Price (₹)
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
            <h2 className="text-base font-bold text-navy-900">
              Configured Categories ({services.length})
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-navy-900">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.shortDescription}</p>
                  </div>
                  <span className="shrink-0 font-bold text-electric-700">
                    {formatCurrency(s.demoStartingPrice)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

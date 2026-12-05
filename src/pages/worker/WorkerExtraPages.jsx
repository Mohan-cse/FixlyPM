import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  IndianRupee,
  TrendingUp,
  CheckCircle2,
  Bell,
  CheckCheck,
  AlertCircle,
  Power,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { useNotifications } from '../../context/NotificationContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { formatCurrency, formatDate, formatDateTime, getTodayInputDate } from '../../utils/formatters'

export function WorkerEarningsPage() {
  const { currentUser } = useAuth()
  const { bookings } = useBooking()

  const completedJobs = bookings.filter(
    (b) => b.workerId === currentUser?.id && b.bookingStatus === 'Completed'
  )

  const todayStr = getTodayInputDate()
  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString().split('T')[0]

  const todayEarnings = completedJobs
    .filter((b) => b.scheduledDate === todayStr)
    .reduce((sum, b) => sum + (b.estimatedServiceCharge || 0), 0)

  const weeklyEarnings = completedJobs
    .filter((b) => b.scheduledDate >= weekAgo)
    .reduce((sum, b) => sum + (b.estimatedServiceCharge || 0), 0)

  const monthlyEarnings = completedJobs.reduce(
    (sum, b) => sum + (b.estimatedServiceCharge || 0),
    0
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Earnings Overview (Demo Data)</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sample earnings computed from your completed demo bookings. Not actual payouts or real
            money.
          </p>
        </div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
          Simulated Demo Figures Only
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-base p-5">
          <IndianRupee className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">
            {formatCurrency(todayEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500">Today&apos;s Demo Earnings</p>
        </div>
        <div className="card-base p-5">
          <TrendingUp className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">
            {formatCurrency(weeklyEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500">Last 7 Days (Demo)</p>
        </div>
        <div className="card-base p-5">
          <IndianRupee className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">
            {formatCurrency(monthlyEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500">Monthly Demo Total</p>
        </div>
        <div className="card-base p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{completedJobs.length}</p>
          <p className="text-xs font-medium text-slate-500">Completed Demo Jobs</p>
        </div>
      </div>

      <div className="card-base p-6">
        <h2 className="text-lg font-bold text-navy-900">Demo Earnings History</h2>
        {completedJobs.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Complete an assigned job in &ldquo;My Jobs&rdquo; to see sample earnings logged here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-3 font-semibold">Booking ID</th>
                  <th className="pb-3 font-semibold">Service</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Demo Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {completedJobs.map((job) => (
                  <tr key={job.bookingId}>
                    <td className="py-3 font-mono text-xs font-bold text-navy-900">
                      {job.bookingId}
                    </td>
                    <td className="py-3 font-semibold text-navy-900">{job.serviceName}</td>
                    <td className="py-3 text-slate-600">{job.customerName}</td>
                    <td className="py-3 text-xs text-slate-500">{formatDate(job.scheduledDate)}</td>
                    <td className="py-3 text-right font-bold text-emerald-700">
                      {formatCurrency(job.estimatedServiceCharge)}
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

export function WorkerProfilePage() {
  const { currentUser, updateCurrentProfile } = useAuth()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    profession: currentUser?.profession || '',
    experienceYears: String(currentUser?.experienceYears ?? 1),
    serviceArea: currentUser?.serviceArea || DEMO_SERVICE_AREAS[0],
    skillsText: (currentUser?.skills || []).join(', '),
    estimatedPrice: String(currentUser?.estimatedPrice ?? 299),
    description: currentUser?.description || '',
    avatarBg: currentUser?.avatarBg || 'bg-electric-600',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSaved(false)
    setError('')

    if (!form.name.trim() || !form.profession.trim()) {
      setError('Name and profession title are required.')
      return
    }

    const skillsArray = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    updateCurrentProfile({
      name: form.name.trim(),
      profession: form.profession.trim(),
      experienceYears: Math.max(0, Number(form.experienceYears) || 0),
      serviceArea: form.serviceArea.trim(),
      skills: skillsArray.length > 0 ? skillsArray : ['Home Repair'],
      estimatedPrice: Math.max(99, Number(form.estimatedPrice) || 299),
      description: form.description.trim(),
      avatarBg: form.avatarBg,
    })
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Professional Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Changes here update how customers see your profile in worker search &amp; booking.
        </p>
      </div>

      <div className="card-base p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <WorkerAvatar worker={{ ...currentUser, avatarBg: form.avatarBg }} size="lg" />
            <div>
              <p className="text-lg font-extrabold text-navy-900">{currentUser?.name}</p>
              <p className="text-xs text-slate-500">Demo Worker ID: {currentUser?.id}</p>
            </div>
          </div>
          <DemoVerifiedBadge />
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
        {saved && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Worker profile updated in shared state!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Profession Title
            </label>
            <input
              type="text"
              required
              value={form.profession}
              onChange={(e) => setForm({ ...form, profession: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              max="50"
              value={form.experienceYears}
              onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Service Area</label>
            <select
              value={form.serviceArea}
              onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
              className="input-base"
            >
              {DEMO_SERVICE_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Estimated Base Charge (₹)
            </label>
            <input
              type="number"
              min="99"
              value={form.estimatedPrice}
              onChange={(e) => setForm({ ...form, estimatedPrice: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Avatar Badge Color
            </label>
            <select
              value={form.avatarBg}
              onChange={(e) => setForm({ ...form, avatarBg: e.target.value })}
              className="input-base"
            >
              <option value="bg-electric-600">Electric Blue</option>
              <option value="bg-navy-800">Deep Navy</option>
              <option value="bg-emerald-700">Emerald</option>
              <option value="bg-indigo-700">Indigo</option>
              <option value="bg-sky-700">Sky Blue</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="e.g. Circuit Faults, MCB Panels, Lighting"
              className="input-base"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Professional Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-base"
            />
          </div>

          <div className="pt-2 sm:col-span-2">
            <button type="submit" className="btn-primary">
              Save Worker Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function WorkerNotificationsPage() {
  const { currentUser } = useAuth()
  const { getNotificationsForUser, markAsRead, markAllAsRead } = useNotifications()

  const list = currentUser ? getNotificationsForUser('worker', currentUser.id) : []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Worker Notifications</h1>
          <p className="mt-1 text-sm text-slate-600">
            Incoming booking alerts and cancellation notices.
          </p>
        </div>
        {list.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => markAllAsRead('worker', currentUser.id)}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <div className="card-base p-10 text-center">
          <Bell className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-bold text-navy-900">No worker notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((item) => (
            <div
              key={item.id}
              className={`card-base flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                !item.read ? 'border-electric-200 bg-electric-50/40' : ''
              }`}
            >
              <div>
                <p className="text-sm font-bold text-navy-900">{item.title}</p>
                <p className="mt-1 text-xs text-slate-600">{item.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(item.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Mark Read
                  </button>
                )}
                <Link to="/worker/requests" className="btn-primary px-3 py-1.5 text-xs">
                  Open Requests
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function WorkerSettingsPage() {
  const { currentUser } = useAuth()
  const { toggleWorkerAvailability } = useBooking()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Worker Settings</h1>
        <p className="mt-1 text-sm text-slate-600">Availability &amp; demo environment notes.</p>
      </div>

      <div className="card-base p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-navy-900">Accepting New Booking Requests</h2>
            <p className="text-xs text-slate-500">
              Currently {currentUser?.isOnline ? 'Online' : 'Offline'} in shared demo state.
            </p>
          </div>
          <button
            type="button"
            onClick={() => currentUser && toggleWorkerAvailability(currentUser.id)}
            className="btn-primary text-xs"
          >
            <Power className="h-4 w-4" />
            Toggle Availability
          </button>
        </div>
        <p className="border-t border-slate-100 pt-4 text-xs text-slate-500">
          Note: All data is persisted locally in your browser&apos;s LocalStorage for demonstration.
          Multi-device dispatch synchronization requires a future backend service.
        </p>
      </div>
    </div>
  )
}

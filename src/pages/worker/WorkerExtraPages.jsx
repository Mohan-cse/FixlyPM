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
  MapPin,
  CheckSquare,
  Upload,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { useNotifications } from '../../context/NotificationContext'
import { usePreferences } from '../../context/PreferencesContext'
import { SettingsPanel } from '../../components/common/SettingsPanel'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { PhotoViewerModal } from '../../components/common/PhotoViewerModal'
import { compressImageFileToDataUrl } from '../../utils/imageUtils'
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
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          Earnings Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Summary of your completed jobs and service payouts.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-base p-5">
          <IndianRupee className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {formatCurrency(todayEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Today&apos;s Earnings
          </p>
        </div>
        <div className="card-base p-5">
          <TrendingUp className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {formatCurrency(weeklyEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Last 7 Days</p>
        </div>
        <div className="card-base p-5">
          <IndianRupee className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {formatCurrency(monthlyEarnings)}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Earnings</p>
        </div>
        <div className="card-base p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {completedJobs.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Jobs</p>
        </div>
      </div>

      <div className="card-base p-6">
        <h2 className="text-lg font-bold text-navy-900 dark:text-white">Earnings History</h2>
        {completedJobs.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Complete an assigned job using the customer&apos;s OTP to see earnings logged here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-navy-700 dark:text-slate-400">
                  <th className="pb-3 font-semibold">Booking ID</th>
                  <th className="pb-3 font-semibold">Service</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                {completedJobs.map((job) => (
                  <tr key={job.bookingId}>
                    <td className="py-3 font-mono text-xs font-bold text-navy-900 dark:text-white">
                      {job.bookingId}
                    </td>
                    <td className="py-3 font-semibold text-navy-900 dark:text-white">
                      {job.serviceName}
                    </td>
                    <td className="py-3 text-slate-600 dark:text-slate-300">{job.customerName}</td>
                    <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(job.scheduledDate)}
                    </td>
                    <td className="py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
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
  const { services } = useBooking()
  const { requestAddressFromGps, locating } = usePreferences()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [photoModal, setPhotoModal] = useState(null)
  const [processingDoc, setProcessingDoc] = useState(false)

  const initialServiceIds =
    currentUser?.serviceIds && currentUser.serviceIds.length > 0
      ? currentUser.serviceIds
      : currentUser?.serviceId
        ? [currentUser.serviceId]
        : ['electrician']

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    profession: currentUser?.profession || '',
    experienceYears: String(currentUser?.experienceYears ?? 1),
    serviceArea: currentUser?.serviceArea || '',
    liveLocation: currentUser?.liveLocation || null,
    serviceIds: initialServiceIds,
    skillsText: (currentUser?.skills || []).join(', '),
    estimatedPrice: String(currentUser?.estimatedPrice ?? 0),
    avatarBg: currentUser?.avatarBg || 'bg-electric-600',
    idProofName: currentUser?.idProofName || '',
    idProofDataUrl: currentUser?.idProofDataUrl || '',
    tradeCertName: currentUser?.tradeCertName || '',
    tradeCertDataUrl: currentUser?.tradeCertDataUrl || '',
    whatsappAlertsEnabled: currentUser?.whatsappAlertsEnabled ?? true,
  })

  const allSelected = services.length > 0 && services.every((s) => form.serviceIds.includes(s.id))

  const toggleService = (id) => {
    setForm((prev) => ({
      ...prev,
      serviceIds: prev.serviceIds.includes(id)
        ? prev.serviceIds.filter((s) => s !== id)
        : [...prev.serviceIds, id],
    }))
  }

  const toggleAll = () => {
    setForm((prev) => ({
      ...prev,
      serviceIds: allSelected ? [] : services.map((s) => s.id),
    }))
  }

  const handleDetectLocation = async () => {
    setError('')
    const res = await requestAddressFromGps()
    if (!res.ok) {
      setError(res.error || 'Could not detect live location.')
      return
    }
    const readable =
      res.address?.formattedLocation ||
      [res.address?.area, res.address?.city, res.address?.pinCode].filter(Boolean).join(', ') ||
      res.address?.displayName ||
      ''
    setForm((prev) => ({
      ...prev,
      serviceArea:
        readable ||
        (res.coords ? `GPS: ${res.coords.lat}, ${res.coords.lng}` : prev.serviceArea),
      liveLocation: res.coords && !res.approximate ? res.coords : prev.liveLocation,
    }))
  }

  const handleDocUpload = async (fieldPrefix, file) => {
    if (!file) return
    setProcessingDoc(true)
    try {
      const dataUrl = await compressImageFileToDataUrl(file)
      setForm((prev) => ({
        ...prev,
        [`${fieldPrefix}Name`]: file.name,
        [`${fieldPrefix}DataUrl`]: dataUrl,
      }))
    } finally {
      setProcessingDoc(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaved(false)
    setError('')

    if (!form.name.trim() || !form.profession.trim() || !form.serviceArea.trim()) {
      setError('Name, profession title, and location are required.')
      return
    }
    if (form.serviceIds.length === 0) {
      setError('Select at least one service category.')
      return
    }

    const skillsArray = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    await updateCurrentProfile({
      name: form.name.trim(),
      profession: form.profession.trim(),
      experienceYears: Math.max(0, Number(form.experienceYears) || 0),
      serviceArea: form.serviceArea.trim(),
      liveLocation: form.liveLocation,
      serviceIds: form.serviceIds,
      skills: skillsArray.length > 0 ? skillsArray : ['Home Repair'],
      estimatedPrice: Number(form.estimatedPrice) || 0,
      avatarBg: form.avatarBg,
      idProofName: form.idProofName,
      idProofDataUrl: form.idProofDataUrl,
      tradeCertName: form.tradeCertName,
      tradeCertDataUrl: form.tradeCertDataUrl,
      whatsappAlertsEnabled: form.whatsappAlertsEnabled,
    })
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          Professional Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Changes here update how customers see your profile and which service requests you receive.
        </p>
      </div>

      <div className="card-base p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5 dark:border-navy-800">
          <div className="flex items-center gap-4">
            <WorkerAvatar worker={{ ...currentUser, avatarBg: form.avatarBg }} size="lg" />
            <div>
              <p className="text-lg font-extrabold text-navy-900 dark:text-white">
                {currentUser?.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser?.verificationStatus === 'rejected' && currentUser?.verificationNotes
                  ? `Admin Note: ${currentUser.verificationNotes}`
                  : currentUser?.demoVerified
                    ? 'ID Verified Pro for household bookings'
                    : 'Upload Govt ID below for Admin verification'}
              </p>
            </div>
          </div>
          <DemoVerifiedBadge worker={currentUser} />
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
        {saved && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Worker profile updated!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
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
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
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
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Work Location
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline dark:text-electric-400"
              >
                <MapPin className="h-3 w-3" />
                {locating ? 'Locating...' : 'Use GPS'}
              </button>
            </div>
            <input
              type="text"
              required
              value={form.serviceArea}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  serviceArea: e.target.value,
                  liveLocation: prev.liveLocation?.approximate ? null : prev.liveLocation,
                }))
              }
              placeholder="Type your city or neighborhood"
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
              Starting Charge (₹)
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
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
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
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Service Access ({form.serviceIds.length} / {services.length})
              </label>
              <button
                type="button"
                onClick={toggleAll}
                className="btn-secondary px-3 py-1 text-xs"
              >
                <CheckSquare className="h-3.5 w-3.5 text-electric-600" />
                {allSelected ? 'All Services Active ✓' : 'Select All Services'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {services.map((srv) => {
                const checked = form.serviceIds.includes(srv.id)
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => toggleService(srv.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                      checked
                        ? 'border-electric-600 bg-electric-50 text-electric-700 dark:bg-electric-600/20 dark:text-electric-300'
                        : 'border-slate-200 text-slate-600 dark:border-navy-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{checked ? '✓' : '○'}</span>
                    <span className="truncate">{srv.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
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

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950 sm:col-span-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <p className="text-sm font-bold text-navy-900 dark:text-white">
                Identity &amp; Trade Verification Documents
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 hover:border-electric-400 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200">
                  <span className="flex items-center gap-2 truncate">
                    <Upload className="h-4 w-4 shrink-0 text-electric-600" />
                    <span className="truncate">
                      {form.idProofName ? `ID: ${form.idProofName}` : 'Upload Govt ID Photo'}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleDocUpload('idProof', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {form.idProofDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: form.idProofDataUrl,
                        title: `ID Proof — ${form.name}`,
                        fileName: form.idProofName || 'id-proof.jpg',
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Preview Uploaded ID
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 hover:border-electric-400 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200">
                  <span className="flex items-center gap-2 truncate">
                    <Upload className="h-4 w-4 shrink-0 text-electric-600" />
                    <span className="truncate">
                      {form.tradeCertName
                        ? `Cert: ${form.tradeCertName}`
                        : 'Upload Trade Certificate (Optional)'}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleDocUpload('tradeCert', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                {form.tradeCertDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: form.tradeCertDataUrl,
                        title: `Trade Certificate — ${form.name}`,
                        fileName: form.tradeCertName || 'trade-cert.jpg',
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Preview Certificate
                  </button>
                )}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.whatsappAlertsEnabled}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, whatsappAlertsEnabled: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-electric-600"
              />
              Receive instant WhatsApp / mobile alerts for nearby customer requests
            </label>
          </div>

          <div className="pt-2 sm:col-span-2">
            <button type="submit" disabled={processingDoc} className="btn-primary">
              {processingDoc ? 'Preparing Document...' : 'Save Worker Profile'}
            </button>
          </div>
        </form>
      </div>
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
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
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Worker Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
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
          <p className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
            No worker notifications yet
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((item) => (
            <div
              key={item.id}
              className={`card-base flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                !item.read
                  ? 'border-electric-200 bg-electric-50/40 dark:border-electric-500/40 dark:bg-electric-500/10'
                  : ''
              }`}
            >
              <div>
                <p className="text-sm font-bold text-navy-900 dark:text-white">{item.title}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(item.createdAt)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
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
    <div className="mx-auto max-w-3xl">
      <SettingsPanel
        extraSection={
          <div className="card-base flex items-center justify-between p-6">
            <div>
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                Accepting New Booking Requests
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Currently {currentUser?.isOnline ? 'Online & Accepting' : 'Offline'}.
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
        }
      />
    </div>
  )
}

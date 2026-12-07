import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Power,
  Inbox,
  Briefcase,
  CheckCircle2,
  IndianRupee,
  Star,
  Calendar,
  ArrowRight,
  MapPin,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react'
import { PhotoViewerModal } from '../../components/common/PhotoViewerModal'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { StatusBadge } from '../../components/common/StatusBadge'
import { DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import {
  getWorkerPendingRequests,
  getOtherOpenPendingRequests,
  getWorkerServiceIds,
} from '../../utils/bookingFilters'
import { formatCurrency, formatDate, getTodayInputDate } from '../../utils/formatters'

export function WorkerDashboardPage() {
  const { currentUser, updateCurrentProfile } = useAuth()
  const [photoModal, setPhotoModal] = useState(null)
  const {
    services,
    bookings,
    toggleWorkerAvailability,
    refreshBookings,
    refreshingBookings,
  } = useBooking()

  useEffect(() => {
    refreshBookings()
  }, [refreshBookings])

  const todayStr = getTodayInputDate()
  const workerServiceIds = getWorkerServiceIds(currentUser)
  const matchingPendingRequests = getWorkerPendingRequests(bookings, currentUser)
  const otherOpenRequests = getOtherOpenPendingRequests(bookings, currentUser)
  const allOpenPending = [...matchingPendingRequests, ...otherOpenRequests]
  const activeServiceNames = services
    .filter((s) => workerServiceIds.includes(s.id))
    .map((s) => s.name)
  const hasAllServices =
    services.length > 0 && services.every((s) => workerServiceIds.includes(s.id))

  const myAssignedJobs = bookings.filter((b) => b.workerId === currentUser?.id)
  const acceptedOrActiveJobs = myAssignedJobs.filter((b) =>
    ['Accepted', 'Worker On The Way', 'Worker Arrived', 'Service In Progress'].includes(
      b.bookingStatus
    )
  )
  const completedJobs = myAssignedJobs.filter((b) => b.bookingStatus === 'Completed')
  const todayJobsCount = myAssignedJobs.filter(
    (b) => b.scheduledDate === todayStr && b.bookingStatus !== 'Cancelled'
  ).length

  const earningsTotal = completedJobs.reduce(
    (sum, b) => sum + (b.estimatedServiceCharge || 0),
    0
  )

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Worker Header & Availability Control */}
      <div className="rounded-3xl border border-navy-800 bg-navy-900 p-6 text-white shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-navy-800 px-3 py-1 text-xs font-semibold text-electric-300">
                {currentUser?.profession}
              </span>
              <DemoVerifiedBadge />
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Hello, {currentUser?.name}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-300">
              <MapPin className="h-4 w-4 text-electric-400" />
              Location: {currentUser?.serviceArea} • {currentUser?.experienceYears} yrs exp
            </p>
          </div>

          <div className="rounded-2xl border border-navy-700 bg-navy-800/80 p-4 sm:min-w-[270px]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Availability Status
                </p>
                <p
                  className={`mt-0.5 text-sm font-extrabold ${
                    currentUser?.isOnline ? 'text-emerald-400' : 'text-slate-300'
                  }`}
                >
                  {currentUser?.isOnline ? 'Online — Receiving Requests' : 'Offline — Paused'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => currentUser && toggleWorkerAvailability(currentUser.id)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  currentUser?.isOnline
                    ? 'bg-emerald-500 text-navy-950 hover:bg-emerald-400'
                    : 'bg-slate-600 text-white hover:bg-slate-500'
                }`}
              >
                <Power className="h-4 w-4" />
                {currentUser?.isOnline ? 'Go Offline' : 'Go Online'}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              Your online status syncs live with customer searches &amp; incoming requests.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <div className="card-base p-4">
          <Calendar className="h-5 w-5 text-electric-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {todayJobsCount}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Today&apos;s Jobs</p>
        </div>

        <div className="card-base p-4">
          <Inbox className="h-5 w-5 text-amber-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {allOpenPending.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Requests
          </p>
        </div>

        <div className="card-base p-4">
          <Briefcase className="h-5 w-5 text-indigo-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {acceptedOrActiveJobs.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Accepted / Active
          </p>
        </div>

        <div className="card-base p-4">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {currentUser?.sampleCompletedJobs || completedJobs.length}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Jobs</p>
        </div>

        <div className="card-base p-4">
          <IndianRupee className="h-5 w-5 text-emerald-600" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {formatCurrency(earningsTotal)}
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Earnings</p>
        </div>

        <div className="card-base p-4">
          <Star className="h-5 w-5 text-amber-500" />
          <p className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
            {currentUser?.sampleRating || 5.0} ★
          </p>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Customer Rating</p>
        </div>
      </div>

      {/* Incoming Requests + Active Jobs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-base p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">Incoming Requests</h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={refreshBookings}
                disabled={refreshingBookings}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshingBookings ? 'animate-spin' : ''}`} />
                {refreshingBookings ? 'Syncing...' : 'Refresh'}
              </button>
              <Link
                to="/worker/requests"
                className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
              >
                Open Request Queue →
              </Link>
            </div>
          </div>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Listening for:{' '}
            <span className="font-semibold text-navy-800 dark:text-slate-200">
              {activeServiceNames.length > 0 ? activeServiceNames.join(', ') : 'No services selected'}
            </span>{' '}
            •{' '}
            {!hasAllServices && (
              <>
                <button
                  type="button"
                  onClick={() => updateCurrentProfile({ serviceIds: services.map((s) => s.id) })}
                  className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Enable All Services
                </button>
                {' • '}
              </>
            )}
            <Link to="/worker/profile" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
              Edit Services
            </Link>
          </p>

          {!currentUser?.isOnline && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <span>You are currently Offline. Go Online to receive &amp; accept new jobs.</span>
              <button
                type="button"
                onClick={() => currentUser && toggleWorkerAvailability(currentUser.id)}
                className="font-bold text-electric-700 underline dark:text-electric-300"
              >
                Go Online Now
              </button>
            </div>
          )}

          {allOpenPending.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-navy-700">
              <p className="text-sm font-semibold text-navy-800 dark:text-slate-200">
                No pending requests right now
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                New customer bookings will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {allOpenPending.slice(0, 3).map((req) => (
                <div
                  key={req.bookingId}
                  className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-500/30 dark:bg-amber-500/10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-navy-800 dark:text-slate-200">
                      {req.bookingId}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Quote on Inspection
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
                    {req.serviceName}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {req.problemDescription}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      Area: {req.address?.area} • {formatDate(req.scheduledDate)}
                    </span>
                    <div className="flex items-center gap-3">
                      {req.imageDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoModal({
                              src: req.imageDataUrl,
                              title: `${req.serviceName} — ${req.bookingId}`,
                              fileName: req.imageAttachmentName || `${req.bookingId}.jpg`,
                            })
                          }
                          className="inline-flex items-center gap-1 font-bold text-slate-700 hover:underline dark:text-slate-200"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          View Photo
                        </button>
                      )}
                      <Link
                        to="/worker/requests"
                        className="font-bold text-electric-600 hover:underline dark:text-electric-400"
                      >
                        Respond →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-base p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">
              Your Active &amp; Upcoming Jobs
            </h2>
            <Link
              to="/worker/jobs"
              className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
            >
              Manage All Jobs →
            </Link>
          </div>

          {acceptedOrActiveJobs.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-navy-700">
              <p className="text-sm font-semibold text-navy-800 dark:text-slate-200">
                No active assigned jobs
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Accept a request from the queue to start working on it.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {acceptedOrActiveJobs.slice(0, 3).map((job) => (
                <div
                  key={job.bookingId}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-navy-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                      {job.bookingId}
                    </span>
                    <StatusBadge status={job.bookingStatus} />
                  </div>
                  <p className="mt-1 text-sm font-bold text-navy-900 dark:text-white">
                    {job.serviceName} — {job.customerName}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {job.address?.area}, {job.address?.city} • {job.scheduledTime}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Link
                      to={`/worker/jobs/${job.bookingId}`}
                      className="btn-primary px-3.5 py-1.5 text-xs"
                    >
                      Update Job Progress
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {job.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoModal({
                            src: job.imageDataUrl,
                            title: `${job.serviceName} — ${job.bookingId}`,
                            fileName: job.imageAttachmentName || `${job.bookingId}.jpg`,
                          })
                        }
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        View Photo
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
    </div>
  )
}

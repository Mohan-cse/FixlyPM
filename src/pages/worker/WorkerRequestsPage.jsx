import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  Power,
  X,
  AlertCircle,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react'
import { PhotoViewerModal } from '../../components/common/PhotoViewerModal'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import {
  getWorkerPendingRequests,
  getOtherOpenPendingRequests,
  getWorkerServiceIds,
} from '../../utils/bookingFilters'
import { formatDate, formatDateTime } from '../../utils/formatters'

export function WorkerRequestsPage() {
  const { currentUser, updateCurrentProfile } = useAuth()
  const {
    services,
    bookings,
    bookingsError,
    refreshingBookings,
    refreshBookings,
    acceptBooking,
    rejectBooking,
    toggleWorkerAvailability,
  } = useBooking()

  const [selectedRequest, setSelectedRequest] = useState(null)
  const [photoModal, setPhotoModal] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [enablingAll, setEnablingAll] = useState(false)

  useEffect(() => {
    refreshBookings()
  }, [refreshBookings])

  const workerServiceIds = getWorkerServiceIds(currentUser)
  const incomingRequests = getWorkerPendingRequests(bookings, currentUser)
  const otherOpenRequests = getOtherOpenPendingRequests(bookings, currentUser)
  const allVisibleRequests = [...incomingRequests, ...otherOpenRequests]
  const activeServiceNames = services
    .filter((s) => workerServiceIds.includes(s.id))
    .map((s) => s.name)
  const hasAllServices =
    services.length > 0 && services.every((s) => workerServiceIds.includes(s.id))

  const handleEnableAllServices = async () => {
    setEnablingAll(true)
    await updateCurrentProfile({ serviceIds: services.map((s) => s.id) })
    setEnablingAll(false)
    setFeedback({
      type: 'success',
      message: 'All service categories are now enabled on your worker profile.',
    })
  }

  const handleAccept = async (bookingId) => {
    if (!currentUser?.isOnline) {
      await toggleWorkerAvailability(currentUser.id)
    }
    const res = await acceptBooking(bookingId, currentUser.id)
    if (res.ok) {
      setSelectedRequest(null)
      setFeedback({
        type: 'success',
        message: `Booking ${bookingId} accepted! Moved to your Accepted Jobs.`,
      })
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Could not accept booking.',
      })
    }
  }

  const handleReject = async (bookingId) => {
    await rejectBooking(bookingId, currentUser.id)
    setSelectedRequest(null)
    setFeedback({
      type: 'info',
      message: `Booking ${bookingId} rejected and removed from your active request queue.`,
    })
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Incoming Job Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Review customer problem details, service area, and confirm directly after accepting.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshBookings}
            disabled={refreshingBookings}
            className="btn-secondary text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingBookings ? 'animate-spin' : ''}`} />
            {refreshingBookings ? 'Refreshing...' : 'Refresh'}
          </button>
          <Link to="/worker/jobs" className="btn-secondary text-xs">
            View My Accepted Jobs →
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs dark:border-navy-800 dark:bg-navy-900">
        <span className="text-slate-600 dark:text-slate-300">
          Receiving bookings for:{' '}
          <strong className="text-navy-900 dark:text-white">
            {activeServiceNames.length > 0 ? activeServiceNames.join(', ') : 'No categories'}
          </strong>
        </span>
        <div className="flex flex-wrap items-center gap-3">
          {!hasAllServices && (
            <button
              type="button"
              onClick={handleEnableAllServices}
              disabled={enablingAll}
              className="font-bold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              {enablingAll ? 'Enabling...' : 'Enable All Services'}
            </button>
          )}
          <Link
            to="/worker/profile"
            className="font-bold text-electric-600 hover:underline dark:text-electric-400"
          >
            Update Services →
          </Link>
        </div>
      </div>

      {bookingsError && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Could not sync bookings: {bookingsError}
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
              : feedback.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200'
                : 'border-slate-200 bg-white text-navy-800 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            {feedback.message}
          </span>
          {feedback.type === 'success' && (
            <Link to="/worker/jobs" className="text-xs font-bold underline">
              Go to My Jobs
            </Link>
          )}
        </div>
      )}

      {!currentUser?.isOnline && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <Power className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
            <div>
              <h2 className="text-sm font-bold text-navy-900 dark:text-white">
                You are Currently Offline
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Go Online so customers can select you directly and you can accept pending requests.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleWorkerAvailability(currentUser.id)}
            className="btn-primary text-xs"
          >
            <Power className="h-4 w-4" />
            Go Online Now
          </button>
        </div>
      )}

      {allVisibleRequests.length === 0 ? (
        <div className="card-base p-10 text-center">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">No Pending Requests</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            New customer bookings will appear here automatically. Click Refresh above to sync now.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {allVisibleRequests.map((req) => {
            const isOtherCategory = !workerServiceIds.includes(req.serviceId) && req.requestedWorkerId !== currentUser?.id
            return (
            <div key={req.bookingId} className="card-base p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-navy-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white dark:bg-electric-600">
                      {req.bookingId}
                    </span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                      Pending Request
                    </span>
                    {req.requestedWorkerId === currentUser.id && (
                      <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-bold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
                        Direct Request for You
                      </span>
                    )}
                    {isOtherCategory && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-navy-800 dark:text-slate-300">
                        Open Category
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                    {req.serviceName}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {req.problemDescription}
                  </p>

                  <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-electric-600" />
                      Area: {req.address?.area}, {req.address?.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-electric-600" />
                      {formatDate(req.scheduledDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-electric-600" />
                      {req.scheduledTime}
                    </span>
                    <span>Requested: {formatDateTime(req.createdAt)}</span>
                  </div>

                  {req.imageDataUrl ? (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPhotoModal({
                            src: req.imageDataUrl,
                            title: `${req.serviceName} — ${req.bookingId}`,
                            fileName: req.imageAttachmentName || `${req.bookingId}.jpg`,
                          })
                        }
                        className="group flex items-center gap-2.5 rounded-xl border border-slate-200 bg-surface-subtle p-1.5 pr-3 text-xs font-bold text-electric-700 hover:border-electric-400 dark:border-navy-700 dark:bg-navy-950 dark:text-electric-300"
                      >
                        <img
                          src={req.imageDataUrl}
                          alt="Customer issue"
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                        <span className="inline-flex items-center gap-1">
                          <ImageIcon className="h-3.5 w-3.5" />
                          View Uploaded Photo
                        </span>
                      </button>
                    </div>
                  ) : req.imageAttachmentName ? (
                    <p className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                      <ImageIcon className="mr-1 inline h-3.5 w-3.5 text-slate-400" />
                      Photo file attached: {req.imageAttachmentName}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-4 dark:border-navy-800 lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Pricing
                    </p>
                    <p className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                      Quote on Inspection
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(req)}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(req.bookingId)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAccept(req.bookingId)}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept Request
                    </button>
                  </div>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      )}

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl dark:border dark:border-navy-700 dark:bg-navy-900 sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
                  {selectedRequest.bookingId}
                </span>
                <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
                  {selectedRequest.serviceName} Request Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-surface-muted dark:hover:bg-navy-800"
                aria-label="Close request details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <div className="rounded-xl bg-surface-subtle p-3.5 dark:bg-navy-950">
                <p className="text-xs font-bold uppercase text-slate-400">Problem Description</p>
                <p className="mt-1">{selectedRequest.problemDescription}</p>
                {selectedRequest.additionalRequirements && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    <strong>Notes:</strong> {selectedRequest.additionalRequirements}
                  </p>
                )}
              </div>

              {selectedRequest.imageDataUrl && (
                <div className="rounded-xl border border-slate-100 p-3 dark:border-navy-800">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase text-slate-400">
                      Customer Uploaded Photo
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoModal({
                          src: selectedRequest.imageDataUrl,
                          title: `${selectedRequest.serviceName} — ${selectedRequest.bookingId}`,
                          fileName:
                            selectedRequest.imageAttachmentName ||
                            `${selectedRequest.bookingId}.jpg`,
                        })
                      }
                      className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                    >
                      Open Full Size ↗
                    </button>
                  </div>
                  <img
                    src={selectedRequest.imageDataUrl}
                    alt="Customer problem upload"
                    onClick={() =>
                      setPhotoModal({
                        src: selectedRequest.imageDataUrl,
                        title: `${selectedRequest.serviceName} — ${selectedRequest.bookingId}`,
                        fileName:
                          selectedRequest.imageAttachmentName ||
                          `${selectedRequest.bookingId}.jpg`,
                      })
                    }
                    className="max-h-48 w-full cursor-pointer rounded-xl object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-100 p-3 dark:border-navy-800">
                  <p className="text-slate-400">General Area</p>
                  <p className="mt-0.5 font-bold text-navy-900 dark:text-white">
                    {selectedRequest.address?.area}, {selectedRequest.address?.city}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-3 dark:border-navy-800">
                  <p className="text-slate-400">Schedule</p>
                  <p className="mt-0.5 font-bold text-navy-900 dark:text-white">
                    {formatDate(selectedRequest.scheduledDate)} • {selectedRequest.scheduledTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-navy-800">
              <button
                type="button"
                onClick={() => handleReject(selectedRequest.bookingId)}
                className="flex-1 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                Reject Request
              </button>
              <button
                type="button"
                onClick={() => handleAccept(selectedRequest.bookingId)}
                className="btn-primary flex-1 text-xs"
              >
                Accept Request
              </button>
            </div>
          </div>
        </div>
      )}
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
    </div>
  )
}

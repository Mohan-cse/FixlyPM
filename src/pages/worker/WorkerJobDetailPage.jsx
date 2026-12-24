import { useState, useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Play,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  KeyRound,
  Phone,
  Image as ImageIcon,
  MessageCircle,
  PhoneCall,
  IndianRupee,
  Upload,
  Siren,
} from 'lucide-react'
import { PhotoViewerModal, WorkPhotoTrigger } from '../../components/common/PhotoViewerModal'
import { VoiceNotePlayer } from '../../components/common/VoiceNoteControl'
import {
  buildSmsAlertUrl,
  buildWhatsAppAlertUrl,
  haversineDistanceKm,
  buildGoogleMapsDirectionsUrl,
  buildOpenStreetMapUrl,
  formatRelativeTime,
} from '../../utils/locationUtils'
import { compressImageFileToDataUrl } from '../../utils/imageUtils'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { ALLOWED_WORKER_TRANSITIONS } from '../../utils/constants'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatDate, formatDateTime } from '../../utils/formatters'

const WORKER_STEP_ACTIONS = [
  {
    requiredStatus: 'Accepted',
    nextStatus: 'Worker On The Way',
    label: 'Start Travelling',
    icon: Navigation,
  },
  {
    requiredStatus: 'Worker On The Way',
    nextStatus: 'Worker Arrived',
    label: 'Mark Arrived',
    icon: MapPin,
  },
  {
    requiredStatus: 'Worker Arrived',
    nextStatus: 'Service In Progress',
    label: 'Start Service',
    icon: Play,
  },
]

export function WorkerJobDetailPage() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const {
    bookings,
    acceptBooking,
    advanceBookingStatus,
    submitInspectionQuote,
    submitAfterWorkPhoto,
    updateWorkerProfile,
  } = useBooking()
  const {
    t,
    requestCurrentLocation,
    locating,
    liveLocationEnabled,
    setLiveLocationEnabled,
    liveCoords,
  } = usePreferences()
  const [otpInput, setOtpInput] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [photoModal, setPhotoModal] = useState(null)
  const [quoteAmount, setQuoteAmount] = useState('')
  const [quoteNotes, setQuoteNotes] = useState('')
  const [warrantyDays, setWarrantyDays] = useState('30')
  const [uploadingAfterPhoto, setUploadingAfterPhoto] = useState(false)
  const lastGpsSyncRef = useRef({ time: 0, coords: null })

  const job = bookings.find((b) => b.bookingId === id)
  const isAssignedToMe = Boolean(job && job.workerId === currentUser?.id)

  useEffect(() => {
    if (
      !isAssignedToMe ||
      job?.bookingStatus !== 'Worker On The Way' ||
      !liveLocationEnabled ||
      !liveCoords?.lat ||
      liveCoords.approximate
    ) {
      return
    }
    const now = Date.now()
    const elapsedMs = now - lastGpsSyncRef.current.time
    const movedKm = haversineDistanceKm(lastGpsSyncRef.current.coords, liveCoords)
    if (elapsedMs >= 20000 || (movedKm !== null && movedKm >= 0.05)) {
      lastGpsSyncRef.current = { time: now, coords: liveCoords }
      updateWorkerProfile(currentUser.id, { liveLocation: liveCoords })
    }
  }, [
    isAssignedToMe,
    job?.bookingStatus,
    liveLocationEnabled,
    liveCoords,
    currentUser?.id,
    updateWorkerProfile,
  ])

  if (!job) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900 dark:text-white">Job Not Found</h1>
        <Link to="/worker/jobs" className="btn-primary mt-5">
          Back to My Jobs
        </Link>
      </div>
    )
  }

  const isPendingUnassigned = job.bookingStatus === 'Pending' && !job.workerId
  const expectedNextStatus = ALLOWED_WORKER_TRANSITIONS[job.bookingStatus]
  const customerCoords = job.address?.coords || null
  const workerLiveCoords =
    currentUser?.liveLocation || (!liveCoords?.approximate ? liveCoords : null)
  const liveDistanceToCustomerKm = haversineDistanceKm(workerLiveCoords, customerCoords)

  const handleAccept = async () => {
    setSubmitting(true)
    const res = await acceptBooking(job.bookingId, currentUser.id)
    setSubmitting(false)
    setFeedback(
      res.ok
        ? { type: 'success', text: 'Job accepted! You can now start travelling.' }
        : { type: 'error', text: res.error }
    )
  }

  const handleStepAction = async (nextStatus) => {
    setSubmitting(true)
    if (nextStatus === 'Worker On The Way') {
      const gpsRes = await requestCurrentLocation({ allowIpFallback: false })
      if (gpsRes.ok && gpsRes.coords && !gpsRes.approximate) {
        setLiveLocationEnabled(true)
        lastGpsSyncRef.current = { time: Date.now(), coords: gpsRes.coords }
        await updateWorkerProfile(currentUser.id, { liveLocation: gpsRes.coords })
      }
    }
    const res = await advanceBookingStatus(job.bookingId, currentUser.id, nextStatus)
    setSubmitting(false)
    setFeedback(
      res.ok
        ? { type: 'success', text: `Job status updated to "${nextStatus}". Customer notified.` }
        : { type: 'error', text: res.error }
    )
  }

  const handleShareLiveGps = async () => {
    const gpsRes = await requestCurrentLocation({ allowIpFallback: false })
    if (!gpsRes.ok || !gpsRes.coords || gpsRes.approximate) {
      setFeedback({
        type: 'error',
        text:
          gpsRes.error ||
          'Could not get accurate device GPS. Please turn on Phone/Browser Location Services and try again.',
      })
      return
    }
    setLiveLocationEnabled(true)
    lastGpsSyncRef.current = { time: Date.now(), coords: gpsRes.coords }
    await updateWorkerProfile(currentUser.id, { liveLocation: gpsRes.coords })
    setFeedback({
      type: 'success',
      text: `Accurate live GPS shared (${gpsRes.coords.lat}, ${gpsRes.coords.lng}${
        gpsRes.coords.accuracy ? `, ±${gpsRes.coords.accuracy}m` : ''
      }). Customer tracking updated.`,
    })
  }

  const handleSubmitQuote = async (e) => {
    e.preventDefault()
    if (!quoteAmount || Number(quoteAmount) <= 0) {
      setFeedback({ type: 'error', text: 'Please enter the agreed inspection quote amount.' })
      return
    }
    setSubmitting(true)
    const res = await submitInspectionQuote(job.bookingId, currentUser.id, {
      amount: quoteAmount,
      notes: quoteNotes,
      warrantyDays: Number(warrantyDays) || 0,
    })
    setSubmitting(false)
    setFeedback(
      res.ok
        ? { type: 'success', text: 'Inspection quote sent to customer for approval!' }
        : { type: 'error', text: res.error }
    )
  }

  const handleAfterPhotoChange = async (file) => {
    if (!file) return
    setUploadingAfterPhoto(true)
    try {
      const dataUrl = await compressImageFileToDataUrl(file)
      const res = await submitAfterWorkPhoto(job.bookingId, currentUser.id, dataUrl)
      setFeedback(
        res.ok
          ? { type: 'success', text: 'After-work completion photo uploaded!' }
          : { type: 'error', text: res.error }
      )
    } finally {
      setUploadingAfterPhoto(false)
    }
  }

  const handleOtpComplete = async (e) => {
    e.preventDefault()
    if (otpInput.trim().length !== 4) {
      setFeedback({ type: 'error', text: 'Please enter the 4-digit OTP from the customer.' })
      return
    }
    setSubmitting(true)
    const res = await advanceBookingStatus(job.bookingId, currentUser.id, 'Completed', otpInput.trim())
    setSubmitting(false)
    setFeedback(
      res.ok
        ? { type: 'success', text: 'OTP Verified! Job marked Completed and customer notified.' }
        : { type: 'error', text: res.error }
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/worker/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Jobs
      </Link>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          {feedback.text}
        </div>
      )}

      {/* Job Overview */}
      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
                {job.bookingId}
              </span>
              {job.isEmergency && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-extrabold text-red-700 dark:bg-red-500/20 dark:text-red-300">
                  <Siren className="h-3.5 w-3.5" />
                  URGENT / EMERGENCY
                </span>
              )}
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">
              {job.serviceName} — {job.customerName}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {job.problemDescription}
            </p>
            {job.callbackRequested && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <PhoneCall className="h-3.5 w-3.5" />
                Call-Back Requested — Customer prefers phone call
              </span>
            )}
            <div className="mt-3">
              <VoiceNotePlayer src={job.voiceNoteDataUrl} />
            </div>
            {job.additionalRequirements && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                <strong>Customer Note:</strong> {job.additionalRequirements}
              </p>
            )}
          </div>
          <StatusBadge status={job.bookingStatus} className="px-3.5 py-1 text-sm" />
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 dark:border-navy-800 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-sm">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Schedule</p>
              <p className="font-semibold text-navy-900 dark:text-white">
                {formatDate(job.scheduledDate)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{job.scheduledTime}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Customer Address</p>
              <p className="font-semibold text-navy-900 dark:text-white">
                {job.address?.building}, {job.address?.street}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {job.address?.area}, {job.address?.city} - {job.address?.pinCode}
              </p>
              {customerCoords && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${customerCoords.lat}&mlon=${customerCoords.lng}#map=16/${customerCoords.lat}/${customerCoords.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                >
                  <Navigation className="h-3 w-3" />
                  Navigate to Live GPS ↗
                </a>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Customer Contact</p>
              {isAssignedToMe && job.customerMobile ? (
                <div className="mt-1 space-y-1.5">
                  <a
                    href={`tel:${job.customerMobile}`}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call {job.customerMobile}
                  </a>
                  <div className="flex flex-wrap gap-1.5">
                    <a
                      href={buildWhatsAppAlertUrl(
                        job.customerMobile,
                        `Hi ${job.customerName}, I am your FixlyPM ${job.serviceName} technician for booking ${job.bookingId}.`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </a>
                    <a
                      href={buildSmsAlertUrl(
                        job.customerMobile,
                        `FixlyPM Update for ${job.bookingId}: Your ${job.serviceName} pro is confirmed.`
                      )}
                      className="inline-flex items-center rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-navy-800 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200"
                    >
                      SMS
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs font-semibold text-navy-900 dark:text-white">
                  {isAssignedToMe ? 'Phone not provided' : 'Visible after accepting job'}
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Quote confirmed on inspection
              </p>
            </div>
          </div>
        </div>

        {(job.imageDataUrl || job.imageAttachmentName || job.afterWorkPhotoDataUrl) && (
          <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 dark:border-navy-800 sm:grid-cols-2">
            {(job.imageDataUrl || job.imageAttachmentName) && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Before — Customer Problem Photo
                </p>
                {job.imageDataUrl ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoModal({
                          src: job.imageDataUrl,
                          title: `Before Work — ${job.bookingId}`,
                          fileName: job.imageAttachmentName || `${job.bookingId}-before.jpg`,
                        })
                      }
                      className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700"
                    >
                      <img
                        src={job.imageDataUrl}
                        alt="Customer uploaded issue"
                        className="h-28 w-40 object-cover transition-transform group-hover:scale-105"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoModal({
                          src: job.imageDataUrl,
                          title: `Before Work — ${job.bookingId}`,
                          fileName: job.imageAttachmentName || `${job.bookingId}-before.jpg`,
                        })
                      }
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      View Before Photo
                    </button>
                  </div>
                ) : (
                  <div className="mt-2.5">
                    <WorkPhotoTrigger booking={job} onOpen={setPhotoModal} />
                  </div>
                )}
              </div>
            )}

            {job.afterWorkPhotoDataUrl && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  After — Technician Completion Proof
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: job.afterWorkPhotoDataUrl,
                        title: `Completed Work — ${job.bookingId}`,
                        fileName: `${job.bookingId}-after.jpg`,
                      })
                    }
                    className="group overflow-hidden rounded-2xl border border-emerald-200 dark:border-emerald-500/30"
                  >
                    <img
                      src={job.afterWorkPhotoDataUrl}
                      alt="Completed service proof"
                      className="h-28 w-40 object-cover transition-transform group-hover:scale-105"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: job.afterWorkPhotoDataUrl,
                        title: `Completed Work — ${job.bookingId}`,
                        fileName: `${job.bookingId}-after.jpg`,
                      })
                    }
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    View After Photo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Worker Progress Action Buttons + OTP Completion */}
      <div className="card-base p-6">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">Job Progress Controls</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Follow each step in order. Completion requires the customer&apos;s 4-digit Completion OTP.
        </p>

        {isPendingUnassigned ? (
          <div className="mt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={handleAccept}
              className="btn-primary"
            >
              <CheckCircle2 className="h-4 w-4" />
              Accept Job Request
            </button>
          </div>
        ) : !isAssignedToMe ? (
          <p className="mt-4 text-sm font-medium text-red-600">
            This booking is assigned to another worker.
          </p>
        ) : job.bookingStatus === 'Cancelled' ? (
          <p className="mt-4 text-sm font-semibold text-red-600">
            This booking was cancelled by the customer.
          </p>
        ) : job.bookingStatus === 'Completed' ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
            Job completed and verified via Customer OTP! Earnings have been credited to your account.
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {WORKER_STEP_ACTIONS.map((action, idx) => {
                const Icon = action.icon
                const isEnabled = expectedNextStatus === action.nextStatus
                const currentIdx = ['Accepted', 'Worker On The Way', 'Worker Arrived', 'Service In Progress'].indexOf(
                  job.bookingStatus
                )
                const isPast = currentIdx > idx

                return (
                  <button
                    key={action.nextStatus}
                    type="button"
                    disabled={!isEnabled || submitting}
                    onClick={() => handleStepAction(action.nextStatus)}
                    className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center text-xs font-bold transition-all ${
                      isEnabled
                        ? 'border-electric-600 bg-electric-600 text-white shadow-md hover:bg-electric-700'
                        : isPast
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-navy-800 dark:bg-navy-950 dark:text-slate-500'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{isPast ? `${action.label} ✓` : action.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Live GPS Location Share while travelling */}
            {['Accepted', 'Worker On The Way'].includes(job.bookingStatus) && (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-bold text-navy-900 dark:text-white">
                      <span>Live Arrival Distance &amp; Map Sharing</span>
                      {liveLocationEnabled && job.bookingStatus === 'Worker On The Way' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          ● Auto-Syncing GPS
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Shares real device GPS only (blocks inaccurate IP-city pins) so your ETA is exact.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleShareLiveGps}
                    disabled={locating}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5 text-electric-600" />
                    {locating ? 'Locking GPS...' : 'Share My Live GPS'}
                  </button>
                </div>

                {workerLiveCoords && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] dark:border-navy-800 dark:bg-navy-900">
                    <span className="text-slate-600 dark:text-slate-300">
                      {workerLiveCoords.approximate ? (
                        <strong className="text-amber-600 dark:text-amber-400">
                          Old approximate coordinate detected — tap Share My Live GPS outdoors/with GPS ON
                        </strong>
                      ) : (
                        <>
                          Your Pin: <strong>{workerLiveCoords.lat}, {workerLiveCoords.lng}</strong>
                          {workerLiveCoords.accuracy ? ` (±${workerLiveCoords.accuracy}m)` : ''}
                          {workerLiveCoords.updatedAt
                            ? ` • ${formatRelativeTime(workerLiveCoords.updatedAt)}`
                            : ''}
                          {liveDistanceToCustomerKm !== null &&
                            liveDistanceToCustomerKm <= 150 &&
                            ` • ${liveDistanceToCustomerKm} km to customer`}
                        </>
                      )}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={buildOpenStreetMapUrl(workerLiveCoords, 15)}
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-electric-600 hover:underline dark:text-electric-400"
                      >
                        Check My Pin ↗
                      </a>
                      {customerCoords && !customerCoords.approximate && (
                        <a
                          href={buildGoogleMapsDirectionsUrl(workerLiveCoords, customerCoords)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          Navigate Route ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* On-Site Inspection Quote Entry */}
            <form
              onSubmit={handleSubmitQuote}
              className="space-y-3 rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                  <IndianRupee className="h-4 w-4 text-emerald-600" />
                  On-Site Inspection Quote &amp; Service Warranty
                </h3>
                {job.quoteStatus !== 'none' && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      job.quoteStatus === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : job.quoteStatus === 'declined'
                          ? 'bg-red-50 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {job.quoteStatus === 'approved'
                      ? `Approved (₹${job.finalQuoteAmount})`
                      : job.quoteStatus === 'declined'
                        ? 'Revision Requested'
                        : `Sent ₹${job.finalQuoteAmount} — Awaiting Approval`}
                  </span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Agreed Quote (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quoteAmount || (job.finalQuoteAmount > 0 ? String(job.finalQuoteAmount) : '')}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    placeholder="e.g. 650"
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Service Warranty
                  </label>
                  <select
                    value={warrantyDays}
                    onChange={(e) => setWarrantyDays(e.target.value)}
                    className="input-base"
                  >
                    <option value="0">No Warranty</option>
                    <option value="7">7 Days Warranty</option>
                    <option value="15">15 Days Warranty</option>
                    <option value="30">30 Days Warranty</option>
                    <option value="90">90 Days Warranty</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy-800 dark:text-slate-200">
                    Parts / Work Summary
                  </label>
                  <input
                    type="text"
                    value={quoteNotes || job.quoteNotes || ''}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="e.g. Replaced capacitor + labor"
                    className="input-base"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-secondary px-4 py-2 text-xs">
                <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
                {job.quoteStatus !== 'none' ? 'Update & Re-send Quote' : 'Send Quote to Customer'}
              </button>
            </form>

            {/* After-Work Proof Photo Upload */}
            {job.bookingStatus === 'Service In Progress' && (
              <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900 dark:text-white">
                      Upload After-Work Photo Proof (Recommended)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Attach a photo of the finished repair before closing with the Customer OTP.
                    </p>
                  </div>
                  <label className="btn-secondary cursor-pointer px-3.5 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5 text-electric-600" />
                    {uploadingAfterPhoto
                      ? 'Uploading Photo...'
                      : job.afterWorkPhotoDataUrl
                        ? 'Change After Photo'
                        : 'Upload After Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingAfterPhoto}
                      onChange={(e) => handleAfterPhotoChange(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* OTP Verification Box for Final Completion */}
            <form
              onSubmit={handleOtpComplete}
              className={`rounded-2xl border p-5 transition-all ${
                job.bookingStatus === 'Service In Progress'
                  ? 'border-electric-500 bg-electric-50/70 dark:border-electric-400 dark:bg-electric-500/10'
                  : 'border-slate-200 bg-slate-50 opacity-60 dark:border-navy-800 dark:bg-navy-950'
              }`}
            >
              <div className="flex items-start gap-3">
                <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-electric-600" />
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                    {t('otpTitle')}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {t('otpWorkerHint')}
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      disabled={job.bookingStatus !== 'Service In Progress' || submitting}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 4-digit OTP"
                      className="input-base font-mono text-base font-bold tracking-[0.25em] sm:w-48"
                    />
                    <button
                      type="submit"
                      disabled={job.bookingStatus !== 'Service In Progress' || submitting}
                      className="btn-primary text-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {t('verifyCompleteBtn')}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Status History */}
      <div className="card-base p-6">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">Activity Log</h2>
        <div className="mt-4 space-y-3">
          {(job.statusHistory || []).map((item, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 text-xs last:border-b-0 dark:border-navy-800"
            >
              <div>
                <p className="font-bold text-navy-900 dark:text-white">{item.status}</p>
                <p className="text-slate-600 dark:text-slate-300">{item.note}</p>
              </div>
              <span className="shrink-0 text-slate-400">{formatDateTime(item.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
    </div>
  )
}

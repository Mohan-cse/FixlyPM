import { useState } from 'react'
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
} from 'lucide-react'
import { PhotoViewerModal, WorkPhotoTrigger } from '../../components/common/PhotoViewerModal'
import { VoiceNotePlayer } from '../../components/common/VoiceNoteControl'
import { buildSmsAlertUrl, buildWhatsAppAlertUrl } from '../../utils/locationUtils'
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
  const { bookings, acceptBooking, advanceBookingStatus } = useBooking()
  const { t } = usePreferences()
  const [otpInput, setOtpInput] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [photoModal, setPhotoModal] = useState(null)

  const job = bookings.find((b) => b.bookingId === id)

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
  const isAssignedToMe = job.workerId === currentUser?.id
  const expectedNextStatus = ALLOWED_WORKER_TRANSITIONS[job.bookingStatus]
  const customerCoords = job.address?.coords || null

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
    const res = await advanceBookingStatus(job.bookingId, currentUser.id, nextStatus)
    setSubmitting(false)
    setFeedback(
      res.ok
        ? { type: 'success', text: `Job status updated to "${nextStatus}". Customer notified.` }
        : { type: 'error', text: res.error }
    )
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
            <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
              {job.bookingId}
            </span>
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

        {(job.imageDataUrl || job.imageAttachmentName) && (
          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-navy-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Customer Uploaded Issue Photo
            </p>
            {job.imageDataUrl ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setPhotoModal({
                      src: job.imageDataUrl,
                      title: `${job.serviceName} — ${job.bookingId}`,
                      fileName: job.imageAttachmentName || `${job.bookingId}.jpg`,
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
                <div className="space-y-1.5">
                  {job.imageAttachmentName && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      File: {job.imageAttachmentName}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: job.imageDataUrl,
                        title: `${job.serviceName} — ${job.bookingId}`,
                        fileName: job.imageAttachmentName || `${job.bookingId}.jpg`,
                      })
                    }
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    View Full Photo
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2.5">
                <WorkPhotoTrigger booking={job} onOpen={setPhotoModal} />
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

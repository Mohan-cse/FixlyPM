import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  Star,
  User,
  KeyRound,
  Navigation,
  Phone,
  Image as ImageIcon,
  MessageCircle,
  ShieldAlert,
  PhoneCall,
  IndianRupee,
  Printer,
  Heart,
  RotateCcw,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react'
import { PhotoViewerModal } from '../../components/common/PhotoViewerModal'
import { VoiceNotePlayer } from '../../components/common/VoiceNoteControl'
import {
  buildGoogleMapsDirectionsUrl,
  buildOpenStreetMapUrl,
  buildSmsAlertUrl,
  buildWhatsAppAlertUrl,
  formatRelativeTime,
  geocodeServiceAddress,
  haversineDistanceKm,
} from '../../utils/locationUtils'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { CANCELLABLE_STATUSES } from '../../utils/constants'
import { StatusBadge } from '../../components/common/StatusBadge'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'

const TIMELINE_STAGES = [
  'Pending',
  'Worker Assigned',
  'Accepted',
  'Worker On The Way',
  'Worker Arrived',
  'Service In Progress',
  'Completed',
]

export function BookingTrackingPage() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const { bookings, workers, cancelBooking, respondToQuote, refreshBookings, refreshingBookings } =
    useBooking()
  const { favoriteWorkerIds, toggleFavoriteWorker, t } = usePreferences()

  const [confirmCancel, setConfirmCancel] = useState(false)
  const [photoModal, setPhotoModal] = useState(null)
  const [showReceipt, setShowReceipt] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [geocodedBookingCoords, setGeocodedBookingCoords] = useState(null)

  const booking = bookings.find(
    (b) => b.bookingId === id && b.customerId === currentUser?.id
  )

  useEffect(() => {
    if (!booking?.address) return
    const saved = booking.address.coords
    if (saved && typeof saved.lat === 'number' && !saved.approximate) {
      setGeocodedBookingCoords(null)
      return
    }
    let active = true
    geocodeServiceAddress(booking.address).then((resolved) => {
      if (active && resolved) {
        setGeocodedBookingCoords(resolved)
      }
    })
    return () => {
      active = false
    }
  }, [booking?.bookingId, booking?.address])

  useEffect(() => {
    if (!booking || booking.bookingStatus !== 'Worker On The Way') return undefined
    const timer = window.setInterval(() => {
      refreshBookings()
    }, 15000)
    return () => window.clearInterval(timer)
  }, [booking, refreshBookings])

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900 dark:text-white">Booking Not Found</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          We could not find booking &ldquo;{id}&rdquo; under your customer account.
        </p>
        <Link to="/customer/bookings" className="btn-primary mt-5">
          Go to My Bookings
        </Link>
      </div>
    )
  }

  const assignedWorker = booking.workerId
    ? workers.find((w) => w.id === booking.workerId)
    : null

  const canCancel = CANCELLABLE_STATUSES.includes(booking.bookingStatus)
  const currentStageIndex = TIMELINE_STAGES.indexOf(booking.bookingStatus)
  const savedBookingCoords = booking.address?.coords
  const activeCoords =
    savedBookingCoords && typeof savedBookingCoords.lat === 'number' && !savedBookingCoords.approximate
      ? savedBookingCoords
      : geocodedBookingCoords || (savedBookingCoords?.lat ? savedBookingCoords : null)
  const workerLiveCoords = assignedWorker?.liveLocation || null
  const isWorkerApprox = Boolean(workerLiveCoords?.approximate)
  const rawDistanceKm = haversineDistanceKm(activeCoords, workerLiveCoords)
  const isRealisticDistance = rawDistanceKm !== null && !isWorkerApprox && rawDistanceKm <= 150
  const workerDistanceKm = isRealisticDistance ? rawDistanceKm : null
  const isFavWorker = assignedWorker ? favoriteWorkerIds.includes(assignedWorker.id) : false

  const handleQuoteDecision = async (decision) => {
    const res = await respondToQuote(booking.bookingId, currentUser.id, decision)
    if (res.ok) {
      setFeedback(
        decision === 'approved'
          ? 'Inspection quote approved! The technician has been notified.'
          : 'Revision requested. Please speak directly with your technician to confirm.'
      )
    } else {
      setFeedback(res.error || 'Could not update quote status.')
    }
  }

  const handleCancel = async () => {
    const res = await cancelBooking(
      booking.bookingId,
      currentUser.id,
      'Cancelled by customer from tracking view'
    )
    if (res.ok) {
      setConfirmCancel(false)
      setFeedback('Booking has been cancelled.')
    } else {
      setFeedback(res.error || 'Could not cancel booking.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/customer/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Bookings
        </Link>
        <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
          Live Service Status Timeline
        </span>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-electric-200 bg-electric-50 p-4 text-sm font-semibold text-electric-900 dark:border-electric-500/30 dark:bg-electric-500/15 dark:text-electric-200">
          {feedback}
        </div>
      )}

      {/* Customer Completion OTP Card (shown until Completed or Cancelled) */}
      {!['Completed', 'Cancelled'].includes(booking.bookingStatus) && booking.completionOtp && (
        <div className="rounded-2xl border-2 border-electric-500 bg-electric-50 p-5 shadow-sm dark:border-electric-400 dark:bg-navy-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-electric-600 text-white">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-electric-700 dark:text-electric-300">
                  {t('otpTitle')}
                </h2>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  {t('otpCustomerHint')}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white px-5 py-2.5 text-center shadow-sm dark:bg-navy-950">
              <p className="text-[10px] font-bold uppercase text-slate-400">Your OTP</p>
              <p className="font-mono text-2xl font-extrabold tracking-[0.25em] text-navy-900 dark:text-white">
                {booking.completionOtp}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Summary Card */}
      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
              {booking.bookingId}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-navy-900 dark:text-white">
              {booking.serviceName}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {booking.problemDescription}
            </p>
            {booking.callbackRequested && (
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-bold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
                <PhoneCall className="h-3.5 w-3.5" />
                Call-Back Requested
              </span>
            )}
            <div className="mt-3">
              <VoiceNotePlayer src={booking.voiceNoteDataUrl} />
            </div>
          </div>
          <StatusBadge status={booking.bookingStatus} className="px-3.5 py-1 text-sm" />
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 dark:border-navy-800 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-sm">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Scheduled Date &amp; Time</p>
              <p className="font-semibold text-navy-900 dark:text-white">
                {formatDate(booking.scheduledDate)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{booking.scheduledTime}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Service Address</p>
              <p className="font-semibold text-navy-900 dark:text-white">
                {booking.address?.building}, {booking.address?.area}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {booking.address?.street}, {booking.address?.city} - {booking.address?.pinCode}
              </p>
              {activeCoords && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activeCoords.lat}&mlon=${activeCoords.lng}#map=16/${activeCoords.lat}/${activeCoords.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                >
                  <Navigation className="h-3 w-3" />
                  Live GPS Map ({activeCoords.lat}, {activeCoords.lng}) ↗
                </a>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Service Pricing</p>
              <p className="text-sm font-extrabold text-navy-900 dark:text-white">
                {booking.finalQuoteAmount > 0
                  ? formatCurrency(booking.finalQuoteAmount)
                  : 'Confirmed on Inspection'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {booking.warrantyDays > 0
                  ? `${booking.warrantyDays}-day service warranty included`
                  : 'Discuss work & quote directly with your professional'}
              </p>
            </div>
          </div>
        </div>

        {(booking.quoteStatus !== 'none' || booking.finalQuoteAmount > 0) && (
          <div className="mt-5 rounded-2xl border border-electric-200 bg-electric-50/60 p-4 dark:border-electric-500/30 dark:bg-electric-500/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                <IndianRupee className="h-4 w-4 text-emerald-600" />
                Inspection Quote: {formatCurrency(booking.finalQuoteAmount)}
                {booking.warrantyDays > 0 && ` • ${booking.warrantyDays}-Day Warranty`}
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  booking.quoteStatus === 'approved'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : booking.quoteStatus === 'declined'
                      ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                }`}
              >
                {booking.quoteStatus === 'approved'
                  ? 'Approved'
                  : booking.quoteStatus === 'declined'
                    ? 'Revision Requested'
                    : 'Waiting for Your Approval'}
              </span>
            </div>
            {booking.quoteNotes && (
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                <strong>Scope:</strong> {booking.quoteNotes}
              </p>
            )}
            {booking.quoteStatus === 'submitted' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuoteDecision('approved')}
                  className="btn-primary px-4 py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Quote
                </button>
                <button
                  type="button"
                  onClick={() => handleQuoteDecision('declined')}
                  className="btn-secondary px-4 py-1.5 text-xs"
                >
                  Request Revision
                </button>
              </div>
            )}
          </div>
        )}

        {(booking.imageDataUrl || booking.afterWorkPhotoDataUrl) && (
          <div className="mt-5 grid gap-5 border-t border-slate-100 pt-5 dark:border-navy-800 sm:grid-cols-2">
            {booking.imageDataUrl && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Before — Your Problem Photo
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: booking.imageDataUrl,
                        title: `Before Work — ${booking.bookingId}`,
                        fileName: booking.imageAttachmentName || `${booking.bookingId}-before.jpg`,
                      })
                    }
                    className="overflow-hidden rounded-xl border border-slate-200 dark:border-navy-700"
                  >
                    <img
                      src={booking.imageDataUrl}
                      alt="Attached booking issue"
                      className="h-24 w-36 object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: booking.imageDataUrl,
                        title: `Before Work — ${booking.bookingId}`,
                        fileName: booking.imageAttachmentName || `${booking.bookingId}-before.jpg`,
                      })
                    }
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    View Before Photo
                  </button>
                </div>
              </div>
            )}

            {booking.afterWorkPhotoDataUrl && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  After — Technician Completion Photo
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: booking.afterWorkPhotoDataUrl,
                        title: `Completed Work — ${booking.bookingId}`,
                        fileName: `${booking.bookingId}-after.jpg`,
                      })
                    }
                    className="overflow-hidden rounded-xl border border-emerald-200 dark:border-emerald-500/30"
                  >
                    <img
                      src={booking.afterWorkPhotoDataUrl}
                      alt="Completed service proof"
                      className="h-24 w-36 object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoModal({
                        src: booking.afterWorkPhotoDataUrl,
                        title: `Completed Work — ${booking.bookingId}`,
                        fileName: `${booking.bookingId}-after.jpg`,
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

      {/* Assigned Worker & Status Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-base p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            Booking Progress Timeline
          </h2>

          {booking.bookingStatus === 'Cancelled' ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <p className="font-bold">This booking was cancelled.</p>
              <p className="mt-1 text-xs">
                You can book a new service anytime from the Services page.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {TIMELINE_STAGES.map((stage, index) => {
                const isDone = currentStageIndex >= index
                const isCurrent = currentStageIndex === index
                const historyItem = [...(booking.statusHistory || [])]
                  .reverse()
                  .find((h) => h.status === stage)

                return (
                  <div key={stage} className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-300 bg-white text-slate-400 dark:border-navy-700 dark:bg-navy-950'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-bold ${
                            isCurrent
                              ? 'text-electric-700 dark:text-electric-300'
                              : isDone
                                ? 'text-navy-900 dark:text-white'
                                : 'text-slate-400'
                          }`}
                        >
                          {stage}
                        </p>
                        {historyItem && (
                          <span className="text-[11px] text-slate-400">
                            {formatDateTime(historyItem.timestamp)}
                          </span>
                        )}
                      </div>
                      {historyItem && (
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                          {historyItem.note}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Worker Info + Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card-base p-6">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Assigned Professional
            </h2>
            {assignedWorker ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3">
                  <WorkerAvatar worker={assignedWorker} size="md" />
                  <div>
                    <p className="font-bold text-navy-900 dark:text-white">{assignedWorker.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {assignedWorker.profession}
                    </p>
                    <div className="mt-1">
                      <DemoVerifiedBadge worker={assignedWorker} />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5 rounded-xl bg-surface-subtle p-3 text-xs text-slate-600 dark:bg-navy-950 dark:text-slate-300">
                  <p>
                    <strong>Experience:</strong> {assignedWorker.experienceYears} years
                  </p>
                  <p>
                    <strong>Rating:</strong> {assignedWorker.sampleRating} ★
                  </p>
                  {assignedWorker.serviceArea && (
                    <p>
                      <strong>Location:</strong> {assignedWorker.serviceArea}
                    </p>
                  )}
                  {assignedWorker.mobile && (
                    <p>
                      <strong>Phone:</strong> {assignedWorker.mobile}
                    </p>
                  )}
                  {workerLiveCoords ? (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                          Technician Live Tracking
                        </span>
                        <button
                          type="button"
                          onClick={refreshBookings}
                          disabled={refreshingBookings}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-electric-600 hover:underline dark:text-electric-400"
                        >
                          <RefreshCw
                            className={`h-3 w-3 ${refreshingBookings ? 'animate-spin' : ''}`}
                          />
                          {refreshingBookings ? 'Syncing...' : 'Refresh'}
                        </button>
                      </div>

                      {isWorkerApprox ? (
                        <p className="font-semibold text-amber-700 dark:text-amber-300">
                          Approximate technician zone only — exact GPS will appear once technician shares GPS.
                        </p>
                      ) : rawDistanceKm !== null && rawDistanceKm > 150 ? (
                        <p className="font-semibold text-amber-700 dark:text-amber-300">
                          GPS mismatch ({rawDistanceKm} km — technician&apos;s device may be using VPN or stale city location). Call technician to confirm exact arrival.
                        </p>
                      ) : workerDistanceKm !== null ? (
                        <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                          {workerDistanceKm < 0.4
                            ? `Arriving now (${workerDistanceKm} km away)`
                            : `Live ETA: ~${Math.max(5, Math.round(workerDistanceKm * 3.5))} mins (${workerDistanceKm} km away)`}
                        </p>
                      ) : (
                        <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                          Live GPS shared by technician
                        </p>
                      )}

                      {!isWorkerApprox && (
                        <>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Pin: {workerLiveCoords.lat}, {workerLiveCoords.lng}
                            {workerLiveCoords.accuracy ? ` (±${workerLiveCoords.accuracy}m)` : ''}
                            {workerLiveCoords.updatedAt
                              ? ` • Updated ${formatRelativeTime(workerLiveCoords.updatedAt)}`
                              : ''}
                          </p>
                          <div className="flex flex-wrap gap-3 pt-0.5">
                            <a
                              href={buildOpenStreetMapUrl(workerLiveCoords, 15)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-electric-600 hover:underline dark:text-electric-400"
                            >
                              <Navigation className="h-3 w-3" />
                              View Technician Pin ↗
                            </a>
                            {activeCoords && (
                              <a
                                href={buildGoogleMapsDirectionsUrl(workerLiveCoords, activeCoords)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                              >
                                <MapPin className="h-3 w-3" />
                                View Live Route ↗
                              </a>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      Technician has not shared live GPS yet. GPS updates automatically once they start travelling.
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFavoriteWorker(assignedWorker.id)}
                    className={`btn-secondary flex-1 text-xs ${
                      isFavWorker ? 'border-rose-300 text-rose-600 dark:text-rose-400' : ''
                    }`}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFavWorker ? 'fill-current' : ''}`} />
                    {isFavWorker ? 'Saved Pro' : 'Save Pro'}
                  </button>
                  <Link
                    to={`/customer/book-service?service=${booking.serviceId}&worker=${assignedWorker.id}`}
                    className="btn-secondary flex-1 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Book Again
                  </Link>
                </div>
                {assignedWorker.mobile && (
                  <div className="space-y-2">
                    <a
                      href={`tel:${assignedWorker.mobile}`}
                      className="btn-primary w-full text-xs"
                    >
                      <Phone className="h-4 w-4" />
                      Call {assignedWorker.name.split(' ')[0]} ({assignedWorker.mobile})
                    </a>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={buildWhatsAppAlertUrl(
                          assignedWorker.mobile,
                          `Hi ${assignedWorker.name}, regarding my FixlyPM booking ${booking.bookingId} (${booking.serviceName}) at ${booking.address?.area}.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                      <a
                        href={buildSmsAlertUrl(
                          assignedWorker.mobile,
                          `FixlyPM Booking ${booking.bookingId}: ${booking.serviceName} at ${booking.address?.area}.`
                        )}
                        className="btn-secondary justify-center px-3 py-2 text-xs"
                      >
                        Send SMS
                      </a>
                    </div>
                  </div>
                )}
                <Link
                  to={`/customer/workers/${assignedWorker.id}`}
                  className="btn-secondary w-full text-xs"
                >
                  View Worker Profile
                </Link>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-5 text-center dark:border-navy-700">
                <User className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-navy-800 dark:text-slate-200">
                  {booking.bookingStatus === 'Cancelled'
                    ? 'No worker assigned'
                    : 'Waiting for a worker to accept'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Once a professional accepts your request, their details appear here live.
                </p>
              </div>
            )}
          </div>

          <div className="card-base space-y-3 p-6">
            <h2 className="text-base font-bold text-navy-900 dark:text-white">Booking Actions</h2>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <p className="flex items-center gap-1.5 font-bold">
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                Household Safety &amp; Trust
              </p>
              <p className="mt-1 leading-relaxed">
                Check the technician&apos;s verified badge before entry and share your 4-digit OTP only
                after the work is completed. Need emergency help?{' '}
                <a href="tel:112" className="font-bold underline">
                  Call Emergency 112
                </a>
              </p>
            </div>

            {booking.bookingStatus === 'Completed' && (
              <button
                type="button"
                onClick={() => setShowReceipt(true)}
                className="btn-secondary w-full text-xs"
              >
                <Printer className="h-4 w-4 text-electric-600" />
                View / Print Service Receipt
              </button>
            )}

            {booking.bookingStatus === 'Completed' && !booking.review && (
              <Link to="/customer/reviews" className="btn-primary w-full text-xs">
                <Star className="h-4 w-4" />
                Rate &amp; Review Service
              </Link>
            )}

            {booking.review && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <p className="font-bold">Your Review ({booking.review.rating} ★)</p>
                <p className="mt-1">{booking.review.comment}</p>
              </div>
            )}

            {canCancel && !confirmCancel && (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                Cancel Booking
              </button>
            )}

            {canCancel && confirmCancel && (
              <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
                <div className="flex items-start gap-2 text-xs text-red-800 dark:text-red-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Are you sure you want to cancel booking {booking.bookingId}?</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Keep Booking
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Confirm Cancel
                  </button>
                </div>
              </div>
            )}

            {!canCancel &&
              booking.bookingStatus !== 'Completed' &&
              booking.bookingStatus !== 'Cancelled' && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cancellation is disabled once the professional has arrived or started service.
                </p>
              )}
          </div>
        </div>
      </div>
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />

      {showReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4"
          onClick={() => setShowReceipt(false)}
        >
          <div
            className="w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-2xl dark:border dark:border-navy-700 dark:bg-navy-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-navy-800">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
                  FixlyPM Digital Service Receipt
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-navy-900 dark:text-white">
                  {booking.bookingId}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                OTP Verified
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex justify-between">
                <span>Customer:</span>
                <strong className="text-navy-900 dark:text-white">{booking.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Service:</span>
                <strong className="text-navy-900 dark:text-white">{booking.serviceName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Technician:</span>
                <strong className="text-navy-900 dark:text-white">
                  {assignedWorker?.name || 'FixlyPM Pro'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Date &amp; Area:</span>
                <strong className="text-navy-900 dark:text-white">
                  {formatDate(booking.scheduledDate)} • {booking.address?.area}
                </strong>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm dark:border-navy-800">
                <span className="font-semibold">Approved Service Total:</span>
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {booking.finalQuoteAmount > 0
                    ? formatCurrency(booking.finalQuoteAmount)
                    : 'Confirmed On-Site'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Service Warranty:</span>
                <strong className="text-navy-900 dark:text-white">
                  {booking.warrantyDays > 0 ? `${booking.warrantyDays} Days` : 'Standard Inspection'}
                </strong>
              </div>
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-4 dark:border-navy-800">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary flex-1 text-xs"
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setShowReceipt(false)}
                className="btn-secondary flex-1 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

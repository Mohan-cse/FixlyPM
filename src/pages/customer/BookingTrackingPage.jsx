import { useState } from 'react'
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
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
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
  const { bookings, workers, cancelBooking } = useBooking()

  const [confirmCancel, setConfirmCancel] = useState(false)
  const [feedback, setFeedback] = useState('')

  const booking = bookings.find(
    (b) => b.bookingId === id && b.customerId === currentUser?.id
  )

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900">Booking Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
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
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Bookings
        </Link>
        <span className="font-mono text-xs font-bold text-slate-500">
          Simulated Status Timeline (No Live GPS)
        </span>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-electric-200 bg-electric-50 p-4 text-sm font-semibold text-electric-900">
          {feedback}
        </div>
      )}

      {/* Header Summary Card */}
      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-electric-600">{booking.bookingId}</span>
            <h1 className="mt-1 text-2xl font-extrabold text-navy-900">{booking.serviceName}</h1>
            <p className="mt-1 text-sm text-slate-600">{booking.problemDescription}</p>
          </div>
          <StatusBadge status={booking.bookingStatus} className="px-3.5 py-1 text-sm" />
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-sm">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Scheduled Date &amp; Time</p>
              <p className="font-semibold text-navy-900">{formatDate(booking.scheduledDate)}</p>
              <p className="text-xs text-slate-600">{booking.scheduledTime}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Service Address</p>
              <p className="font-semibold text-navy-900">
                {booking.address?.building}, {booking.address?.area}
              </p>
              <p className="text-xs text-slate-600">
                {booking.address?.street}, {booking.address?.city} - {booking.address?.pinCode}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Estimated Total</p>
              <p className="text-lg font-extrabold text-navy-900">
                {formatCurrency(booking.estimatedPrice)}
              </p>
              <p className="text-[11px] text-slate-500">
                Service {formatCurrency(booking.estimatedServiceCharge)} + Fee{' '}
                {formatCurrency(booking.demoPlatformFee)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Assigned Worker & Status Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Progress Timeline */}
        <div className="card-base p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">Booking Progress Timeline</h2>

          {booking.bookingStatus === 'Cancelled' ? (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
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
                          : 'border border-slate-300 bg-white text-slate-400'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-bold ${
                            isCurrent
                              ? 'text-electric-700'
                              : isDone
                                ? 'text-navy-900'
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
                        <p className="mt-0.5 text-xs text-slate-600">{historyItem.note}</p>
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
            <h2 className="text-base font-bold text-navy-900">Assigned Professional</h2>
            {assignedWorker ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3">
                  <WorkerAvatar worker={assignedWorker} size="md" />
                  <div>
                    <p className="font-bold text-navy-900">{assignedWorker.name}</p>
                    <p className="text-xs text-slate-500">{assignedWorker.profession}</p>
                    <div className="mt-1">
                      <DemoVerifiedBadge />
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface-subtle p-3 text-xs text-slate-600 space-y-1">
                  <p>
                    <strong>Experience:</strong> {assignedWorker.experienceYears} years
                  </p>
                  <p>
                    <strong>Sample Rating:</strong> {assignedWorker.sampleRating} ★
                  </p>
                  <p>
                    <strong>Service Area:</strong> {assignedWorker.serviceArea}
                  </p>
                </div>
                <Link
                  to={`/customer/workers/${assignedWorker.id}`}
                  className="btn-secondary w-full text-xs"
                >
                  View Worker Profile
                </Link>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-5 text-center">
                <User className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-navy-800">
                  {booking.bookingStatus === 'Cancelled'
                    ? 'No worker assigned'
                    : 'Waiting for a worker to accept'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Once a worker accepts in the Worker Portal, their details appear here automatically.
                </p>
              </div>
            )}
          </div>

          {/* Actions Card */}
          <div className="card-base p-6 space-y-3">
            <h2 className="text-base font-bold text-navy-900">Booking Actions</h2>

            {booking.bookingStatus === 'Completed' && !booking.review && (
              <Link to="/customer/reviews" className="btn-primary w-full text-xs">
                <Star className="h-4 w-4" />
                Rate &amp; Review Service
              </Link>
            )}

            {booking.review && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <p className="font-bold">Your Review ({booking.review.rating} ★)</p>
                <p className="mt-1">{booking.review.comment}</p>
              </div>
            )}

            {canCancel && !confirmCancel && (
              <button
                type="button"
                onClick={() => setConfirmCancel(true)}
                className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100"
              >
                Cancel Booking
              </button>
            )}

            {canCancel && confirmCancel && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs text-red-800">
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
                <p className="text-xs text-slate-500">
                  Cancellation is disabled once the professional has arrived or started service.
                </p>
              )}
          </div>
        </div>
      </div>
    </div>
  )
}

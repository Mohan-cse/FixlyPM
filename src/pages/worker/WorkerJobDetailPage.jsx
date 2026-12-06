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
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { ALLOWED_WORKER_TRANSITIONS } from '../../utils/constants'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'

const WORKER_PROGRESS_ACTIONS = [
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
  {
    requiredStatus: 'Service In Progress',
    nextStatus: 'Completed',
    label: 'Mark Completed',
    icon: CheckCircle2,
  },
]

export function WorkerJobDetailPage() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const { bookings, acceptBooking, advanceBookingStatus } = useBooking()
  const [feedback, setFeedback] = useState(null)

  const job = bookings.find((b) => b.bookingId === id)

  if (!job) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900">Job Not Found</h1>
        <Link to="/worker/jobs" className="btn-primary mt-5">
          Back to My Jobs
        </Link>
      </div>
    )
  }

  const isPendingUnassigned = job.bookingStatus === 'Pending' && !job.workerId
  const isAssignedToMe = job.workerId === currentUser?.id

  const handleAccept = async () => {
    const res = await acceptBooking(job.bookingId, currentUser.id)
    setFeedback(
      res.ok
        ? { type: 'success', text: 'Job accepted! You can now start travelling.' }
        : { type: 'error', text: res.error }
    )
  }

  const handleStepAction = async (nextStatus) => {
    const res = await advanceBookingStatus(job.bookingId, currentUser.id, nextStatus)
    setFeedback(
      res.ok
        ? { type: 'success', text: `Job status updated to "${nextStatus}". Customer notified.` }
        : { type: 'error', text: res.error }
    )
  }

  const expectedNextStatus = ALLOWED_WORKER_TRANSITIONS[job.bookingStatus]

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/worker/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Jobs
      </Link>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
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
            <span className="font-mono text-xs font-bold text-electric-600">{job.bookingId}</span>
            <h1 className="mt-1 text-2xl font-extrabold text-navy-900">
              {job.serviceName} — {job.customerName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{job.problemDescription}</p>
            {job.additionalRequirements && (
              <p className="mt-2 text-xs text-slate-500">
                <strong>Customer Note:</strong> {job.additionalRequirements}
              </p>
            )}
          </div>
          <StatusBadge status={job.bookingStatus} className="px-3.5 py-1 text-sm" />
        </div>

        <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 text-sm">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Schedule</p>
              <p className="font-semibold text-navy-900">{formatDate(job.scheduledDate)}</p>
              <p className="text-xs text-slate-600">{job.scheduledTime}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Customer Address</p>
              <p className="font-semibold text-navy-900">
                {job.address?.building}, {job.address?.street}
              </p>
              <p className="text-xs text-slate-600">
                {job.address?.area}, {job.address?.city} - {job.address?.pinCode}
              </p>
              {job.address?.directions && (
                <p className="mt-0.5 text-[11px] text-slate-500">{job.address.directions}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <div>
              <p className="text-xs text-slate-500">Estimated Service Pay (Demo)</p>
              <p className="text-lg font-extrabold text-emerald-700">
                {formatCurrency(job.estimatedServiceCharge)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Worker Progress Action Buttons */}
      <div className="card-base p-6">
        <h2 className="text-base font-bold text-navy-900">Job Progress Controls</h2>
        <p className="mt-1 text-xs text-slate-500">
          Follow each step in order. Completing a service is only enabled once the service has been
          started.
        </p>

        {isPendingUnassigned ? (
          <div className="mt-4">
            <button type="button" onClick={handleAccept} className="btn-primary">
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
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            Job completed! Customer booking history and demo earnings have been updated.
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORKER_PROGRESS_ACTIONS.map((action) => {
              const Icon = action.icon
              const isEnabled = expectedNextStatus === action.nextStatus
              const isPast =
                ['Worker On The Way', 'Worker Arrived', 'Service In Progress', 'Completed'].includes(
                  job.bookingStatus
                ) &&
                WORKER_PROGRESS_ACTIONS.findIndex((a) => a.nextStatus === action.nextStatus) <
                  WORKER_PROGRESS_ACTIONS.findIndex((a) => a.nextStatus === expectedNextStatus)

              return (
                <button
                  key={action.nextStatus}
                  type="button"
                  disabled={!isEnabled}
                  onClick={() => handleStepAction(action.nextStatus)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center text-xs font-bold transition-all ${
                    isEnabled
                      ? 'border-electric-600 bg-electric-600 text-white shadow-md hover:bg-electric-700'
                      : isPast
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{isPast ? `${action.label} ✓` : action.label}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Status History */}
      <div className="card-base p-6">
        <h2 className="text-base font-bold text-navy-900">Activity Log</h2>
        <div className="mt-4 space-y-3">
          {(job.statusHistory || []).map((item, idx) => (
            <div key={idx} className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2.5 text-xs last:border-b-0">
              <div>
                <p className="font-bold text-navy-900">{item.status}</p>
                <p className="text-slate-600">{item.note}</p>
              </div>
              <span className="shrink-0 text-slate-400">{formatDateTime(item.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

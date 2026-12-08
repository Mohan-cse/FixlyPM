import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  PhoneCall,
  Siren,
} from 'lucide-react'
import { PhotoViewerModal, WorkPhotoTrigger } from '../../components/common/PhotoViewerModal'
import { VoiceNotePlayer } from '../../components/common/VoiceNoteControl'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { StatusBadge } from '../../components/common/StatusBadge'
import { getWorkerPendingRequests, getOtherOpenPendingRequests } from '../../utils/bookingFilters'
import { formatDate, getTodayInputDate } from '../../utils/formatters'

const JOB_TABS = [
  { id: 'pending', label: 'Pending Requests' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'rejected', label: 'Rejected' },
]

export function WorkerJobsPage() {
  const { currentUser } = useAuth()
  const {
    bookings,
    acceptBooking,
    toggleWorkerAvailability,
    refreshBookings,
    refreshingBookings,
  } = useBooking()
  const [activeTab, setActiveTab] = useState('pending')
  const [photoModal, setPhotoModal] = useState(null)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    refreshBookings()
  }, [refreshBookings])

  const todayStr = getTodayInputDate()

  const categorized = useMemo(() => {
    const mine = bookings.filter((b) => b.workerId === currentUser?.id)
    const pendingMatched = getWorkerPendingRequests(bookings, currentUser)
    const pendingOther = getOtherOpenPendingRequests(bookings, currentUser)
    return {
      pending: [...pendingMatched, ...pendingOther],
      accepted: mine.filter((b) => b.bookingStatus === 'Accepted'),
      upcoming: mine.filter(
        (b) =>
          ['Accepted', 'Worker Assigned'].includes(b.bookingStatus) &&
          b.scheduledDate > todayStr
      ),
      active: mine.filter((b) =>
        ['Worker On The Way', 'Worker Arrived', 'Service In Progress'].includes(b.bookingStatus)
      ),
      completed: mine.filter((b) => b.bookingStatus === 'Completed'),
      rejected: bookings.filter((b) =>
        (b.rejectedByWorkerIds || []).includes(currentUser?.id)
      ),
    }
  }, [bookings, currentUser, todayStr])

  const handleQuickAccept = async (bookingId) => {
    setFeedback('')
    if (!currentUser?.isOnline) {
      await toggleWorkerAvailability(currentUser.id)
    }
    const res = await acceptBooking(bookingId, currentUser.id)
    if (res.ok) {
      setFeedback(`Booking ${bookingId} accepted!`)
      setActiveTab('accepted')
    } else {
      setFeedback(res.error || 'Could not accept booking.')
    }
  }

  const currentList = categorized[activeTab] || []

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Job Management</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage accepted jobs and update status milestones through OTP-verified completion.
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
          <Link to="/worker/requests" className="btn-primary text-xs">
            Open Request Queue
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-navy-800">
        {JOB_TABS.map((tab) => {
          const count = categorized[tab.id]?.length || 0
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                activeTab === tab.id
                  ? 'bg-navy-900 text-white dark:bg-electric-600'
                  : 'bg-white text-slate-600 hover:bg-surface-muted dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-navy-800'
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === tab.id
                    ? 'bg-electric-600 text-white dark:bg-navy-950'
                    : 'bg-slate-100 text-navy-800 dark:bg-navy-800 dark:text-slate-200'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {currentList.length === 0 ? (
        <div className="card-base p-10 text-center">
          <p className="text-base font-bold text-navy-900 dark:text-white">No {activeTab} jobs</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Jobs in this stage will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((job) => (
            <div key={job.bookingId} className="card-base p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
                      {job.bookingId}
                    </span>
                    {activeTab === 'rejected' ? (
                      <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                        Rejected by You
                      </span>
                    ) : (
                      <StatusBadge status={job.bookingStatus} />
                    )}
                    {job.isEmergency && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-extrabold text-red-700 dark:bg-red-500/20 dark:text-red-300">
                        <Siren className="h-3 w-3" />
                        URGENT
                      </span>
                    )}
                    {job.callbackRequested && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        <PhoneCall className="h-3 w-3" />
                        Call-Back Requested
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                    {job.serviceName} • {job.customerName}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {job.problemDescription}
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-electric-600" />
                      {formatDate(job.scheduledDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-electric-600" />
                      {job.scheduledTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-electric-600" />
                      {job.address?.area}, {job.address?.city}
                    </span>
                  </div>
                  {(job.imageDataUrl || job.imageAttachmentName || job.voiceNoteDataUrl) && (
                    <div className="space-y-2 pt-2">
                      <WorkPhotoTrigger booking={job} onOpen={setPhotoModal} />
                      <VoiceNotePlayer src={job.voiceNoteDataUrl} compact />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-navy-800 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Pricing</p>
                    <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      On-Site Quote
                    </p>
                  </div>
                  {activeTab === 'pending' ? (
                    <button
                      type="button"
                      onClick={() => handleQuickAccept(job.bookingId)}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept Request
                    </button>
                  ) : (
                    activeTab !== 'rejected' && (
                      <Link
                        to={`/worker/jobs/${job.bookingId}`}
                        className="btn-primary px-4 py-2 text-xs"
                      >
                        Manage Job
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <PhotoViewerModal photo={photoModal} onClose={() => setPhotoModal(null)} />
    </div>
  )
}

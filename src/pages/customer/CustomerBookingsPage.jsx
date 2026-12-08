import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, MapPin, ArrowRight, Plus, KeyRound, RotateCcw, Siren } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatCurrency, formatDate, getTodayInputDate } from '../../utils/formatters'

const TABS = [
  { id: 'active', label: 'Active' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

export function CustomerBookingsPage() {
  const { currentUser } = useAuth()
  const { bookings } = useBooking()
  const [activeTab, setActiveTab] = useState('active')

  const todayStr = getTodayInputDate()

  const categorized = useMemo(() => {
    const mine = bookings.filter((b) => b.customerId === currentUser?.id)
    return {
      active: mine.filter((b) =>
        ['Pending', 'Worker Assigned', 'Accepted', 'Worker On The Way', 'Worker Arrived', 'Service In Progress'].includes(
          b.bookingStatus
        )
      ),
      upcoming: mine.filter(
        (b) =>
          !['Completed', 'Cancelled'].includes(b.bookingStatus) &&
          b.scheduledDate > todayStr
      ),
      completed: mine.filter((b) => b.bookingStatus === 'Completed'),
      cancelled: mine.filter((b) => b.bookingStatus === 'Cancelled'),
    }
  }, [bookings, currentUser?.id, todayStr])

  const currentList = categorized[activeTab] || []

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track active requests, upcoming schedules, and completed service history.
          </p>
        </div>
        <Link to="/customer/book-service" className="btn-primary">
          <Plus className="h-4 w-4" />
          New Booking
        </Link>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-navy-800">
        {TABS.map((tab) => {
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

      {/* Booking Cards */}
      {currentList.length === 0 ? (
        <div className="card-base p-10 text-center">
          <p className="text-base font-bold text-navy-900 dark:text-white">
            No {activeTab} bookings
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Bookings in this status category will appear here.
          </p>
          <Link to="/customer/book-service" className="btn-primary mt-5">
            Book a Service
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {currentList.map((booking) => (
            <div key={booking.bookingId} className="card-base p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-electric-600 dark:text-electric-400">
                      {booking.bookingId}
                    </span>
                    <StatusBadge status={booking.bookingStatus} />
                    {booking.isEmergency && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-extrabold text-red-700 dark:bg-red-500/20 dark:text-red-300">
                        <Siren className="h-3 w-3" />
                        Urgent
                      </span>
                    )}
                    {!['Completed', 'Cancelled'].includes(booking.bookingStatus) &&
                      booking.completionOtp && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-electric-50 px-2.5 py-0.5 font-mono text-xs font-bold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
                          <KeyRound className="h-3 w-3" />
                          OTP: {booking.completionOtp}
                        </span>
                      )}
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                    {booking.serviceName}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {booking.problemDescription}
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-electric-600" />
                      {formatDate(booking.scheduledDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-electric-600" />
                      {booking.scheduledTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-electric-600" />
                      {booking.address?.area}, {booking.address?.city}
                    </span>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-navy-800 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Pricing</p>
                    <p className="text-xs font-extrabold text-navy-900 dark:text-white">
                      {booking.finalQuoteAmount > 0
                        ? formatCurrency(booking.finalQuoteAmount)
                        : 'Inspection Quote'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {booking.workerId &&
                      ['Completed', 'Cancelled'].includes(booking.bookingStatus) && (
                        <Link
                          to={`/customer/book-service?service=${booking.serviceId}&worker=${booking.workerId}`}
                          className="btn-secondary px-3 py-2 text-xs"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Book Again
                        </Link>
                      )}
                    <Link
                      to={`/customer/booking/${booking.bookingId}`}
                      className="btn-primary px-4 py-2 text-xs"
                    >
                      Open Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPin,
  Search,
  ArrowRight,
  Bell,
  Star,
  Calendar,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { useNotifications } from '../../context/NotificationContext'
import { usePreferences } from '../../context/PreferencesContext'
import { SERVICE_NAMES_TA } from '../../i18n/translations'
import { getServiceAccentClass } from '../../utils/serviceColors'
import { ServiceIcon } from '../../components/common/ServiceIcon'
import { StatusBadge } from '../../components/common/StatusBadge'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { formatDate, formatDateTime } from '../../utils/formatters'

export function CustomerDashboardPage() {
  const { currentUser } = useAuth()
  const { services, workers, bookings } = useBooking()
  const { getNotificationsForUser, markAsRead } = useNotifications()
  const { language, t } = usePreferences()
  const navigate = useNavigate()

  const [searchQuery, setSearchQuery] = useState('')

  const customerBookings = bookings.filter((b) => b.customerId === currentUser?.id)
  const activeBooking = customerBookings.find(
    (b) => !['Completed', 'Cancelled'].includes(b.bookingStatus)
  )
  const recentBookings = customerBookings.slice(0, 4)

  const popularServices = services.filter((s) => s.popular).slice(0, 6)
  const recommendedWorkers = workers.filter((w) => w.isOnline).slice(0, 3)
  const notifications = currentUser
    ? getNotificationsForUser('customer', currentUser.id).slice(0, 4)
    : []

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    navigate(`/customer/services?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-electric-950 p-6 text-white shadow-xl dark:border dark:border-navy-800 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-electric-500/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-3 py-1 text-xs font-semibold text-electric-300">
              <MapPin className="h-3.5 w-3.5" />
              {currentUser?.address?.area || 'Your Area'}
              {currentUser?.address?.city ? `, ${currentUser.address.city}` : ''}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Welcome back, {currentUser?.name?.split(' ')[0] || 'Customer'}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              {t('brandTagline')} Book a professional or track your active home services.
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search service (Electrician, AC...)"
                className="w-full rounded-xl border border-navy-700 bg-navy-800 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-electric-400 focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Active Booking + Notifications Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-base p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">Active Booking</h2>
            <Link
              to="/customer/bookings"
              className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
            >
              All Bookings
            </Link>
          </div>

          {activeBooking ? (
            <div className="mt-4 rounded-2xl border border-electric-100 bg-electric-50/40 p-5 dark:border-electric-500/30 dark:bg-electric-500/10">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {activeBooking.bookingId}
                  </span>
                  <h3 className="mt-0.5 text-base font-extrabold text-navy-900 dark:text-white">
                    {activeBooking.serviceName}
                  </h3>
                </div>
                <StatusBadge status={activeBooking.bookingStatus} />
              </div>

              <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                {activeBooking.problemDescription}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-electric-600" />
                  {formatDate(activeBooking.scheduledDate)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-electric-600" />
                  {activeBooking.scheduledTime}
                </span>
                <span className="font-bold text-navy-900 dark:text-white">
                  On-Site Quote
                </span>
                {activeBooking.completionOtp && (
                  <span className="rounded-lg bg-white px-2 py-0.5 font-mono font-bold text-electric-700 dark:bg-navy-900 dark:text-electric-300">
                    OTP: {activeBooking.completionOtp}
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to={`/customer/booking/${activeBooking.bookingId}`}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  Track Booking Status
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-navy-700">
              <CheckCircle2 className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-navy-800 dark:text-slate-200">
                No active bookings right now
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Need a quick repair or maintenance visit?
              </p>
              <Link to="/customer/book-service" className="btn-primary mt-4 text-xs">
                {t('navBookService')}
              </Link>
            </div>
          )}
        </div>

        {/* Notifications Panel */}
        <div className="card-base p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-navy-900 dark:text-white">
              <Bell className="h-4 w-4 text-electric-600" />
              {t('notifications')}
            </h2>
            <Link
              to="/customer/notifications"
              className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
            >
              View All
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {notifications.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No notifications yet.</p>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markAsRead(item.id)
                    if (item.bookingId) navigate(`/customer/booking/${item.bookingId}`)
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    item.read
                      ? 'border-slate-100 bg-white hover:bg-surface-subtle dark:border-navy-800 dark:bg-navy-950'
                      : 'border-electric-200 bg-electric-50/50 hover:bg-electric-50 dark:border-electric-500/30 dark:bg-electric-500/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-navy-900 dark:text-white">{item.title}</p>
                    {!item.read && <span className="h-2 w-2 rounded-full bg-electric-600" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.message}</p>
                  <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(item.createdAt)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Popular Categories */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">
            {t('popularServicesEyebrow')}
          </h2>
          <Link
            to="/customer/services"
            className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
          >
            {t('viewAllServices')} →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {popularServices.map((service) => {
            const displayName =
              language === 'ta' ? SERVICE_NAMES_TA[service.id] || service.name : service.name
            return (
              <Link
                key={service.id}
                to={`/customer/book-service?service=${service.id}`}
                className="card-interactive flex flex-col items-center p-4 text-center"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${getServiceAccentClass(
                    service.id
                  )}`}
                >
                  <ServiceIcon name={service.iconName} className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-bold text-navy-900 dark:text-white">
                  {displayName}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {service.estimatedDuration}
                </p>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recommended Professionals */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-900 dark:text-white">
              Recommended Professionals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Online verified specialists ready in your area
            </p>
          </div>
          <Link
            to="/customer/workers"
            className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
          >
            Explore All Pros →
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {recommendedWorkers.map((worker) => (
            <div key={worker.id} className="card-base p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <WorkerAvatar worker={worker} size="md" />
                  <div>
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                      {worker.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {worker.profession}
                    </p>
                  </div>
                </div>
                <DemoVerifiedBadge />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {worker.sampleRating} ({worker.sampleCompletedJobs} jobs)
                </span>
                <span className="font-bold text-navy-900 dark:text-white">
                  {worker.serviceArea || 'Available'}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Link
                  to={`/customer/workers/${worker.id}`}
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  View Profile
                </Link>
                <Link
                  to={`/customer/book-service?service=${worker.serviceId}&worker=${worker.id}`}
                  className="btn-primary px-3 py-2 text-xs"
                >
                  Book Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Booking History */}
      <div className="card-base p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900 dark:text-white">
            Recent Booking History
          </h2>
          <Link
            to="/customer/bookings"
            className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
          >
            Manage Bookings
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          {recentBookings.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You have not created any bookings yet.
            </p>
          ) : (
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-navy-700 dark:text-slate-400">
                  <th className="pb-3 font-semibold">Booking ID</th>
                  <th className="pb-3 font-semibold">Service</th>
                  <th className="pb-3 font-semibold">Scheduled</th>
                  <th className="pb-3 font-semibold">Area</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
                {recentBookings.map((booking) => (
                  <tr
                    key={booking.bookingId}
                    className="hover:bg-surface-subtle dark:hover:bg-navy-950"
                  >
                    <td className="py-3 font-mono text-xs font-bold text-navy-900 dark:text-white">
                      {booking.bookingId}
                    </td>
                    <td className="py-3 font-semibold text-navy-900 dark:text-white">
                      {booking.serviceName}
                    </td>
                    <td className="py-3 text-xs text-slate-600 dark:text-slate-300">
                      {formatDate(booking.scheduledDate)} • {booking.scheduledTime}
                    </td>
                    <td className="py-3 font-semibold text-navy-900 dark:text-white">
                      {booking.address?.area || '—'}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={booking.bookingStatus} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/customer/booking/${booking.bookingId}`}
                        className="text-xs font-bold text-electric-600 hover:underline dark:text-electric-400"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

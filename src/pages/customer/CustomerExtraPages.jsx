import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Bell,
  Star,
  User,
  RotateCcw,
  AlertCircle,
  CheckCheck,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { useNotifications } from '../../context/NotificationContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { formatDate, formatDateTime } from '../../utils/formatters'

export function CustomerProfilePage() {
  const { currentUser, updateCurrentProfile } = useAuth()
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    mobile: currentUser?.mobile || '',
    building: currentUser?.address?.building || '',
    street: currentUser?.address?.street || '',
    area: currentUser?.address?.area || 'Indiranagar',
    city: currentUser?.address?.city || 'Bengaluru',
    pinCode: currentUser?.address?.pinCode || '',
    directions: currentUser?.address?.directions || '',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSaved(false)
    setError('')

    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid name and email address.')
      return
    }
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    updateCurrentProfile({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      mobile: form.mobile.trim(),
      address: {
        building: form.building.trim(),
        street: form.street.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        pinCode: form.pinCode.trim(),
        directions: form.directions.trim(),
      },
    })
    setSaved(true)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Customer Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update your contact info and default service address for faster bookings.
        </p>
      </div>

      <div className="card-base p-6 sm:p-8">
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
        {saved && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Profile saved to shared demo state &amp; LocalStorage!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-50 text-electric-600">
              <User className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-navy-900">{currentUser?.name}</p>
              <p className="text-xs text-slate-500">Demo Customer ID: {currentUser?.id}</p>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Mobile Number
            </label>
            <input
              type="tel"
              maxLength={10}
              required
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
              className="input-base"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Default Service Address
            </h2>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              House / Building Name
            </label>
            <input
              type="text"
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Street</label>
            <input
              type="text"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">Area</label>
            <input
              type="text"
              list="profile-areas"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              className="input-base"
            />
            <datalist id="profile-areas">
              {DEMO_SERVICE_AREAS.map((area) => (
                <option key={area} value={area} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="input-base"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">PIN Code</label>
            <input
              type="text"
              maxLength={6}
              value={form.pinCode}
              onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })}
              className="input-base"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-semibold text-navy-800">
              Additional Directions
            </label>
            <input
              type="text"
              value={form.directions}
              onChange={(e) => setForm({ ...form, directions: e.target.value })}
              className="input-base"
            />
          </div>

          <div className="pt-2 sm:col-span-2">
            <button type="submit" className="btn-primary">
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function CustomerNotificationsPage() {
  const { currentUser } = useAuth()
  const { getNotificationsForUser, markAsRead, markAllAsRead } = useNotifications()

  const list = currentUser ? getNotificationsForUser('customer', currentUser.id) : []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time demo updates for your bookings and service completions.
          </p>
        </div>
        {list.some((n) => !n.read) && (
          <button
            type="button"
            onClick={() => markAllAsRead('customer', currentUser.id)}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <div className="card-base p-10 text-center">
          <Bell className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-bold text-navy-900">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((item) => (
            <div
              key={item.id}
              className={`card-base flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                !item.read ? 'border-electric-200 bg-electric-50/40' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-navy-900">{item.title}</p>
                  {!item.read && (
                    <span className="rounded-full bg-electric-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      New
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-600">{item.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(item.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Mark Read
                  </button>
                )}
                {item.bookingId && (
                  <Link
                    to={`/customer/booking/${item.bookingId}`}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    View Booking
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function CustomerReviewsPage() {
  const { currentUser } = useAuth()
  const { bookings, workers, submitReview } = useBooking()

  const [ratings, setRatings] = useState({})
  const [comments, setComments] = useState({})
  const [feedback, setFeedback] = useState('')

  const completedBookings = bookings.filter(
    (b) => b.customerId === currentUser?.id && b.bookingStatus === 'Completed'
  )

  const pendingReviews = completedBookings.filter((b) => !b.review)
  const submittedReviews = completedBookings.filter((b) => Boolean(b.review))

  const handleReviewSubmit = async (bookingId) => {
    const rating = ratings[bookingId] || 5
    const comment = comments[bookingId] || ''
    if (comment.trim().length < 5) {
      setFeedback('Please write at least a short comment (5+ characters) before submitting.')
      return
    }
    const res = await submitReview(bookingId, currentUser.id, { rating, comment })
    if (res.ok) {
      setFeedback(`Review submitted for booking ${bookingId}! Worker sample rating updated.`)
    } else {
      setFeedback(res.error || 'Could not submit review.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Service Reviews &amp; Ratings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reviews can only be submitted for Completed bookings. Submitted reviews update demo
          worker profiles immediately.
        </p>
      </div>

      {feedback && (
        <div className="rounded-2xl border border-electric-200 bg-electric-50 p-4 text-sm font-semibold text-electric-900">
          {feedback}
        </div>
      )}

      {/* Pending Reviews */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-navy-900">
          Completed Services Ready for Review ({pendingReviews.length})
        </h2>

        {pendingReviews.length === 0 ? (
          <div className="card-base p-6 text-sm text-slate-500">
            No completed bookings awaiting a review right now. Active or pending bookings cannot be
            reviewed until a worker marks them Completed.
          </div>
        ) : (
          pendingReviews.map((booking) => {
            const worker = workers.find((w) => w.id === booking.workerId)
            const currentRating = ratings[booking.bookingId] || 5

            return (
              <div key={booking.bookingId} className="card-base p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-electric-600">
                      {booking.bookingId}
                    </span>
                    <h3 className="text-base font-bold text-navy-900">
                      {booking.serviceName} — {worker?.name || 'Professional'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Completed on {formatDate(booking.scheduledDate)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                    Star Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatings((prev) => ({ ...prev, [booking.bookingId]: star }))}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= currentRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-navy-800">{currentRating} / 5</span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                    Your Feedback
                  </label>
                  <textarea
                    rows={3}
                    value={comments[booking.bookingId] || ''}
                    onChange={(e) =>
                      setComments((prev) => ({ ...prev, [booking.bookingId]: e.target.value }))
                    }
                    placeholder="Share how the service went..."
                    className="input-base"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleReviewSubmit(booking.bookingId)}
                  className="btn-primary text-xs"
                >
                  Submit Demo Review
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Submitted Reviews */}
      {submittedReviews.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-navy-900">Your Submitted Reviews</h2>
          {submittedReviews.map((booking) => (
            <div key={booking.bookingId} className="card-base p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-navy-900">
                  {booking.serviceName} ({booking.bookingId})
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {booking.review.rating} / 5
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{booking.review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function CustomerSettingsPage() {
  const { resetDemoData } = useBooking()
  const [resetDone, setResetDone] = useState(false)

  const handleReset = () => {
    resetDemoData()
    setResetDone(true)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Customer Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Demo persistence controls and architecture notes.
        </p>
      </div>

      <div className="card-base p-6 space-y-4">
        <h2 className="text-base font-bold text-navy-900">LocalStorage Demo Persistence</h2>
        <p className="text-sm text-slate-600">
          FixlyPM stores bookings, worker availability, and profiles locally in your browser&apos;s
          LocalStorage so customer and worker portals stay synchronized in the same browser.
          Cross-device real-time synchronization requires a future backend API and database.
        </p>

        {resetDone && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
            Demo services, workers, and bookings have been restored to initial sample state.
          </div>
        )}

        <button type="button" onClick={handleReset} className="btn-secondary text-xs">
          <RotateCcw className="h-4 w-4" />
          Reset Sample Demo Data
        </button>
      </div>
    </div>
  )
}

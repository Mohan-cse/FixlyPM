import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Star, MapPin, Briefcase, CheckCircle2, CalendarPlus, Heart } from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'

export function WorkerProfilePage() {
  const { id } = useParams()
  const { workers, services } = useBooking()
  const { favoriteWorkerIds, toggleFavoriteWorker } = usePreferences()

  const worker = workers.find((w) => w.id === id)
  const service = worker ? services.find((s) => s.id === worker.serviceId) : null

  if (!worker) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900 dark:text-white">
          Worker Profile Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          The requested worker profile could not be found.
        </p>
        <Link to="/customer/workers" className="btn-primary mt-5">
          Back to Professionals
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/customer/workers"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Worker Listing
      </Link>

      {/* Main Profile Header */}
      <div className="card-base p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <WorkerAvatar worker={worker} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                  {worker.name}
                </h1>
                <DemoVerifiedBadge worker={worker} />
              </div>
              <p className="mt-1 text-sm font-semibold text-electric-600 dark:text-electric-400">
                {worker.profession} • {service?.name || 'Home Service'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-electric-600" />
                  {worker.experienceYears} years experience
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-electric-600" />
                  {worker.serviceArea}
                  {worker.city && worker.city !== worker.serviceArea ? `, ${worker.city}` : ''}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    worker.isOnline
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-400'
                  }`}
                >
                  {worker.isOnline ? 'Online & Available' : 'Currently Offline'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 text-left dark:border-navy-700 dark:bg-navy-950 sm:text-right">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pricing</p>
            <p className="mt-0.5 text-base font-extrabold text-navy-900 dark:text-white">
              Confirmed on Inspection
            </p>
            <p className="text-[11px] text-slate-400">Direct discussion with pro</p>
            <Link
              to={`/customer/book-service?service=${worker.serviceId}&worker=${worker.id}`}
              className="btn-primary mt-3 w-full text-xs"
            >
              <CalendarPlus className="h-4 w-4" />
              Book this Worker
            </Link>
            <button
              type="button"
              onClick={() => toggleFavoriteWorker(worker.id)}
              className="btn-secondary mt-2 w-full text-xs"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  favoriteWorkerIds.includes(worker.id) ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
              {favoriteWorkerIds.includes(worker.id) ? 'Saved in Favorites' : 'Save Pro to Favorites'}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 text-center dark:border-navy-800">
          <div>
            <p className="flex items-center justify-center gap-1 text-xl font-extrabold text-navy-900 dark:text-white">
              {worker.sampleRating}
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Customer Rating</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy-900 dark:text-white">
              {worker.sampleCompletedJobs}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Jobs Completed</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy-900 dark:text-white">
              {worker.sampleReviewCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Verified Reviews</p>
          </div>
        </div>
      </div>

      {/* Services & Skills */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">Service Categories</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(worker.serviceIds || [worker.serviceId]).map((sid) => {
              const sObj = services.find((s) => s.id === sid)
              return (
                <span
                  key={sid}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface-muted px-3 py-1.5 text-xs font-semibold text-navy-800 dark:bg-navy-800 dark:text-slate-200"
                >
                  {sObj?.name || sid}
                </span>
              )
            })}
          </div>
        </div>

        <div className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">Key Skills</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(worker.skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric-50 px-3 py-1.5 text-xs font-semibold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="card-base p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900 dark:text-white">Customer Reviews</h2>
        </div>

        {!worker.sampleReviews || worker.sampleReviews.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            No reviews recorded yet for this professional.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {worker.sampleReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-slate-100 bg-surface-subtle p-4 dark:border-navy-800 dark:bg-navy-950"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-navy-900 dark:text-white">
                    {rev.customerName}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {rev.rating}
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{rev.comment}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">{rev.date}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

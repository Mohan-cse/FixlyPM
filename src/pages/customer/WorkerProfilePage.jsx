import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Star, MapPin, Briefcase, CheckCircle2, CalendarPlus } from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { formatCurrency } from '../../utils/formatters'

export function WorkerProfilePage() {
  const { id } = useParams()
  const { workers, services } = useBooking()

  const worker = workers.find((w) => w.id === id)
  const service = worker ? services.find((s) => s.id === worker.serviceId) : null

  if (!worker) {
    return (
      <div className="mx-auto max-w-2xl card-base p-10 text-center">
        <h1 className="text-xl font-bold text-navy-900">Worker Profile Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested demo worker profile could not be found.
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
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy-900"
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
                <h1 className="text-2xl font-extrabold text-navy-900">{worker.name}</h1>
                <DemoVerifiedBadge />
              </div>
              <p className="mt-1 text-sm font-semibold text-electric-600">
                {worker.profession} • {service?.name || 'Home Service'}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-electric-600" />
                  {worker.experienceYears} years experience
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-electric-600" />
                  {worker.serviceArea}, {worker.city}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    worker.isOnline
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {worker.isOnline ? 'Online & Available (Demo)' : 'Currently Offline (Demo)'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 text-left sm:text-right">
            <p className="text-xs font-medium text-slate-500">Estimated Service Charge</p>
            <p className="mt-0.5 text-2xl font-extrabold text-navy-900">
              {formatCurrency(worker.estimatedPrice)}
            </p>
            <p className="text-[11px] text-slate-400">Demo starting estimate</p>
            <Link
              to={`/customer/book-service?service=${worker.serviceId}&worker=${worker.id}`}
              className="btn-primary mt-3 w-full text-xs"
            >
              <CalendarPlus className="h-4 w-4" />
              Book this Worker
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 text-center">
          <div>
            <p className="flex items-center justify-center gap-1 text-xl font-extrabold text-navy-900">
              {worker.sampleRating}
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </p>
            <p className="text-xs text-slate-500">Sample Rating</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy-900">{worker.sampleCompletedJobs}</p>
            <p className="text-xs text-slate-500">Sample Jobs Done</p>
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy-900">{worker.sampleReviewCount}</p>
            <p className="text-xs text-slate-500">Sample Reviews</p>
          </div>
        </div>
      </div>

      {/* Description & Skills */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900">About the Professional</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{worker.description}</p>
        </div>

        <div className="card-base p-6">
          <h2 className="text-base font-bold text-navy-900">Key Skills</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {(worker.skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric-50 px-3 py-1.5 text-xs font-semibold text-electric-700"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Sample Reviews */}
      <div className="card-base p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900">Sample Customer Reviews</h2>
          <span className="text-xs font-medium text-slate-500">Demo Review Data</span>
        </div>

        {!worker.sampleReviews || worker.sampleReviews.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No sample reviews recorded yet for this professional.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {worker.sampleReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-slate-100 bg-surface-subtle p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-navy-900">{rev.customerName}</p>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {rev.rating}
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{rev.comment}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">{rev.date}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Star, MapPin, Briefcase, Filter, Heart } from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { getWorkerLocalityScore } from '../../utils/locationUtils'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'

export function WorkerListPage() {
  const { workers, services } = useBooking()
  const { liveCoords, favoriteWorkerIds, toggleFavoriteWorker } = usePreferences()
  const [searchParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [serviceFilter, setServiceFilter] = useState(searchParams.get('service') || 'all')
  const [areaFilter, setAreaFilter] = useState(searchParams.get('area') || '')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [minRating, setMinRating] = useState('0')
  const [sortBy, setSortBy] = useState('local-first')

  const filteredWorkers = useMemo(() => {
    return workers
      .filter((w) => {
        if (favoritesOnly && !favoriteWorkerIds.includes(w.id)) return false
        if (
          serviceFilter !== 'all' &&
          w.serviceId !== serviceFilter &&
          !(w.serviceIds || []).includes(serviceFilter)
        ) {
          return false
        }
        if (
          areaFilter.trim() &&
          !w.serviceArea.toLowerCase().includes(areaFilter.trim().toLowerCase())
        ) {
          return false
        }
        if (availabilityFilter === 'online' && !w.isOnline) return false
        if (availabilityFilter === 'offline' && w.isOnline) return false
        if ((w.sampleRating || 0) < Number(minRating)) return false
        if (query.trim()) {
          const q = query.trim().toLowerCase()
          const matches =
            w.name.toLowerCase().includes(q) ||
            w.profession.toLowerCase().includes(q) ||
            w.serviceArea.toLowerCase().includes(q) ||
            (w.skills || []).some((s) => s.toLowerCase().includes(q))
          if (!matches) return false
        }
        return true
      })
      .map((worker) => ({
        worker,
        locality: getWorkerLocalityScore(worker, areaFilter || query, liveCoords),
      }))
      .sort((a, b) => {
        if (sortBy === 'local-first') return b.locality.rankScore - a.locality.rankScore
        if (sortBy === 'rating-desc') {
          return (b.worker.sampleRating || 0) - (a.worker.sampleRating || 0)
        }
        if (sortBy === 'exp-desc') {
          return (b.worker.experienceYears || 0) - (a.worker.experienceYears || 0)
        }
        return 0
      })
  }, [
    workers,
    serviceFilter,
    areaFilter,
    availabilityFilter,
    favoritesOnly,
    favoriteWorkerIds,
    minRating,
    query,
    sortBy,
    liveCoords,
  ])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Find Service Professionals
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Browse verified home service specialists by skill, location, availability, and rating.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300">
          Live Availability
        </span>
      </div>

      {/* Filters Panel */}
      <div className="card-base p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Filter className="h-3.5 w-3.5 text-electric-600" />
          Filter &amp; Sort Professionals
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, skill, area..."
              className="input-base pl-9"
            />
          </div>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="input-base"
            aria-label="Filter by service"
          >
            <option value="all">All Services</option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            placeholder="Filter by area / city"
            className="input-base"
            aria-label="Filter by service area"
          />

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="input-base"
            aria-label="Filter by availability"
          >
            <option value="all">All Availability</option>
            <option value="online">Online Now</option>
            <option value="offline">Offline</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-base"
            aria-label="Sort workers"
          >
            <option value="local-first">Sort: Nearby &amp; Verified First</option>
            <option value="rating-desc">Sort: Highest Rating</option>
            <option value="exp-desc">Sort: Most Experienced</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-navy-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              Minimum Rating:
            </span>
            {['0', '4.5', '4.8'].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setMinRating(val)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  minRating === val
                    ? 'bg-electric-600 text-white'
                    : 'bg-surface-muted text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
                }`}
              >
                {val === '0' ? 'Any' : `${val}★+`}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                favoritesOnly
                  ? 'bg-rose-600 text-white'
                  : 'bg-surface-muted text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300'
              }`}
            >
              <Heart className={`h-3 w-3 ${favoritesOnly ? 'fill-current' : ''}`} />
              Saved Pros ({favoriteWorkerIds.length})
            </button>
          </div>
          <span className="font-medium text-slate-500 dark:text-slate-400">
            Showing {filteredWorkers.length} of {workers.length} professionals
          </span>
        </div>
      </div>

      {/* Worker Cards */}
      {filteredWorkers.length === 0 ? (
        <div className="card-base p-10 text-center">
          <p className="text-base font-bold text-navy-900 dark:text-white">
            No professionals match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your area filter or selecting All Availability.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setServiceFilter('all')
              setAreaFilter('')
              setAvailabilityFilter('all')
              setMinRating('0')
            }}
            className="btn-secondary mt-4"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkers.map(({ worker, locality }) => (
            <div key={worker.id} className="card-interactive flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <WorkerAvatar worker={worker} size="md" />
                    <div>
                      <h2 className="text-base font-bold text-navy-900 dark:text-white">
                        {worker.name}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {worker.profession}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFavoriteWorker(worker.id)}
                      className={`rounded-lg border p-1.5 transition-colors ${
                        favoriteWorkerIds.includes(worker.id)
                          ? 'border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-400'
                          : 'border-slate-200 text-slate-400 hover:text-rose-500 dark:border-navy-700'
                      }`}
                      aria-label="Save worker as favorite"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          favoriteWorkerIds.includes(worker.id) ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        worker.isOnline
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-400'
                      }`}
                    >
                      {worker.isOnline ? 'Available' : 'Offline'}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <DemoVerifiedBadge worker={worker} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                    <Star className="h-3 w-3 fill-current" />
                    {worker.sampleRating}
                  </span>
                  {locality.label && (
                    <span className="rounded-full bg-electric-50 px-2.5 py-0.5 text-[11px] font-bold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
                      {locality.label}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-surface-subtle p-3 text-xs text-slate-600 dark:bg-navy-950 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-electric-600" />
                    <span>{worker.experienceYears} yrs exp</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-electric-600" />
                    <span className="truncate">{worker.serviceArea}</span>
                  </div>
                  <div className="col-span-2 text-slate-500 dark:text-slate-400">
                    {worker.sampleCompletedJobs} completed jobs
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 dark:border-navy-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Pricing</p>
                    <p className="text-xs font-extrabold text-navy-900 dark:text-white">
                      Quote on Inspection
                    </p>
                  </div>
                  <div className="flex gap-2">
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Star, MapPin, Briefcase, Filter } from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { WorkerAvatar, DemoVerifiedBadge } from '../../components/common/WorkerAvatar'
import { formatCurrency } from '../../utils/formatters'

export function WorkerListPage() {
  const { workers, services } = useBooking()
  const [searchParams] = useSearchParams()

  const [query, setQuery] = useState('')
  const [serviceFilter, setServiceFilter] = useState(searchParams.get('service') || 'all')
  const [areaFilter, setAreaFilter] = useState(searchParams.get('area') || 'all')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [minRating, setMinRating] = useState('0')
  const [sortBy, setSortBy] = useState('rating-desc')

  const filteredWorkers = useMemo(() => {
    return workers
      .filter((w) => {
        if (serviceFilter !== 'all' && w.serviceId !== serviceFilter) return false
        if (
          areaFilter !== 'all' &&
          w.serviceArea.toLowerCase() !== areaFilter.toLowerCase()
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
      .sort((a, b) => {
        if (sortBy === 'rating-desc') return (b.sampleRating || 0) - (a.sampleRating || 0)
        if (sortBy === 'exp-desc') return (b.experienceYears || 0) - (a.experienceYears || 0)
        if (sortBy === 'price-asc') return (a.estimatedPrice || 0) - (b.estimatedPrice || 0)
        if (sortBy === 'price-desc') return (b.estimatedPrice || 0) - (a.estimatedPrice || 0)
        return 0
      })
  }, [workers, serviceFilter, areaFilter, availabilityFilter, minRating, query, sortBy])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Find Service Professionals</h1>
          <p className="mt-1 text-sm text-slate-600">
            All worker profiles, ratings, and job counts below are sample demo data. Availability
            reflects live worker online/offline toggles.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
          Sample Demo Profiles
        </span>
      </div>

      {/* Filters Panel */}
      <div className="card-base p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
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

          <select
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            className="input-base"
            aria-label="Filter by service area"
          >
            <option value="all">All Demo Areas</option>
            {DEMO_SERVICE_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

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
            <option value="rating-desc">Sort: Highest Sample Rating</option>
            <option value="exp-desc">Sort: Most Experienced</option>
            <option value="price-asc">Sort: Price Low to High</option>
            <option value="price-desc">Sort: Price High to Low</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Minimum Sample Rating:</span>
            {['0', '4.5', '4.8'].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setMinRating(val)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  minRating === val
                    ? 'bg-electric-600 text-white'
                    : 'bg-surface-muted text-slate-600 hover:bg-slate-200'
                }`}
              >
                {val === '0' ? 'Any' : `${val}★+`}
              </button>
            ))}
          </div>
          <span className="font-medium text-slate-500">
            Showing {filteredWorkers.length} of {workers.length} demo professionals
          </span>
        </div>
      </div>

      {/* Worker Cards */}
      {filteredWorkers.length === 0 ? (
        <div className="card-base p-10 text-center">
          <p className="text-base font-bold text-navy-900">No professionals match your filters</p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching to &ldquo;All Demo Areas&rdquo; or &ldquo;All Availability&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setServiceFilter('all')
              setAreaFilter('all')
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
          {filteredWorkers.map((worker) => (
            <div key={worker.id} className="card-interactive flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <WorkerAvatar worker={worker} size="md" />
                    <div>
                      <h2 className="text-base font-bold text-navy-900">{worker.name}</h2>
                      <p className="text-xs font-medium text-slate-500">{worker.profession}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      worker.isOnline
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {worker.isOnline ? 'Available' : 'Offline'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <DemoVerifiedBadge />
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    <Star className="h-3 w-3 fill-current" />
                    {worker.sampleRating} (Sample)
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-surface-subtle p-3 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-electric-600" />
                    <span>{worker.experienceYears} yrs exp</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-electric-600" />
                    <span>{worker.serviceArea}</span>
                  </div>
                  <div className="col-span-2 text-slate-500">
                    {worker.sampleCompletedJobs} sample completed jobs
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-500">Est. Starting Charge</p>
                    <p className="text-base font-extrabold text-navy-900">
                      {formatCurrency(worker.estimatedPrice)}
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

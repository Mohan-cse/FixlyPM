import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Clock, ArrowRight, CheckCircle2, X, Users } from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { getServiceAccentClass } from '../../utils/serviceColors'
import { ServiceIcon } from '../../components/common/ServiceIcon'

export function CustomerServicesPage() {
  const { services, workers } = useBooking()
  const [searchParams] = useSearchParams()

  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [selectedService, setSelectedService] = useState(null)

  const filteredServices = services.filter((srv) => {
    const matchesQuery =
      !query.trim() ||
      srv.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      srv.shortDescription.toLowerCase().includes(query.trim().toLowerCase())

    const matchesFilter =
      categoryFilter === 'all' ||
      (categoryFilter === 'popular' && srv.popular) ||
      srv.id === categoryFilter

    return matchesQuery && matchesFilter
  })

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
            Home Services Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Browse all {services.length} FixlyPM home service categories. Service charges are quoted
            by the professional after inspecting your issue.
          </p>
        </div>
        <Link to="/customer/book-service" className="btn-primary shrink-0">
          Start Custom Booking
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Search & Category Filter */}
      <div className="card-base flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search electricians, AC repair, RO water purifier..."
            className="input-base pl-10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-base sm:w-56"
          aria-label="Filter by category"
        >
          <option value="all">All Categories ({services.length})</option>
          <option value="popular">Popular Services</option>
          {services.map((srv) => (
            <option key={srv.id} value={srv.id}>
              {srv.name}
            </option>
          ))}
        </select>
      </div>

      {/* Services Grid */}
      {filteredServices.length === 0 ? (
        <div className="card-base p-10 text-center">
          <p className="text-base font-bold text-navy-900 dark:text-white">
            No services match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or choosing All Categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setCategoryFilter('all')
            }}
            className="btn-secondary mt-4"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((srv) => {
            const onlinePros = workers.filter(
              (w) =>
                w.isOnline &&
                (w.serviceId === srv.id || (w.serviceIds || []).includes(srv.id))
            ).length

            return (
              <div key={srv.id} className="card-interactive flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${getServiceAccentClass(
                        srv.id
                      )}`}
                    >
                      <ServiceIcon name={srv.iconName} className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-navy-700 dark:bg-navy-800 dark:text-slate-300">
                      {onlinePros} Online Pros
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-navy-900 dark:text-white">
                    {srv.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {srv.shortDescription}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-electric-600" />
                    Typical duration: {srv.estimatedDuration}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-navy-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Pricing
                      </p>
                      <p className="text-xs font-extrabold text-navy-900 dark:text-white">
                        On-Site Quote
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedService(srv)}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        Details
                      </button>
                      <Link
                        to={`/customer/book-service?service=${srv.id}`}
                        className="btn-primary px-3 py-2 text-xs"
                      >
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Service Details Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl dark:border dark:border-navy-700 dark:bg-navy-900 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-50 text-electric-600 dark:bg-electric-500/20 dark:text-electric-300">
                  <ServiceIcon name={selectedService.iconName} className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">
                    {selectedService.name}
                  </h2>
                  <p className="text-xs font-semibold text-electric-600 dark:text-electric-400">
                    Duration: {selectedService.estimatedDuration} • Price quoted on inspection
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-surface-muted hover:text-navy-900 dark:hover:bg-navy-800 dark:hover:text-white"
                aria-label="Close service details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedService.fullDescription}
            </p>

            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Common Included Tasks
              </h3>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {selectedService.commonTasks?.map((task) => (
                  <li
                    key={task}
                    className="flex items-center gap-2 text-sm text-navy-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    {task}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5 dark:border-navy-800">
              <Link
                to={`/customer/workers?service=${selectedService.id}`}
                className="btn-secondary flex-1"
              >
                <Users className="h-4 w-4" />
                Browse {selectedService.name}s
              </Link>
              <Link
                to={`/customer/book-service?service=${selectedService.id}`}
                className="btn-primary flex-1"
              >
                Book Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const MotionDiv = motion.div
import {
  MapPin,
  Search,
  ArrowRight,
  ShieldCheck,
  Clock,
  BadgeIndianRupee,
  Activity,
  Star,
  Layers,
  CheckCircle2,
  Briefcase,
  CalendarClock,
  TrendingUp,
  ClipboardList,
  Sparkles,
} from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { SAMPLE_TESTIMONIALS } from '../../data/mockUsers'
import { ServiceIcon } from '../../components/common/ServiceIcon'
import { formatCurrency } from '../../utils/formatters'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Select a service',
    description: 'Pick from electricians, plumbers, carpenters, AC technicians, and more.',
    icon: Search,
  },
  {
    step: '02',
    title: 'Choose a professional',
    description: 'Compare nearby online pros by sample ratings, experience, and estimated fee.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Confirm your booking',
    description: 'Enter your service address, choose a preferred slot or ASAP, and submit.',
    icon: CheckCircle2,
  },
  {
    step: '04',
    title: 'Get your service completed',
    description: 'Follow status updates from acceptance through completion and share feedback.',
    icon: Activity,
  },
]

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Verified Worker Profiles',
    badge: 'Demo Verification Label',
    description: 'Each worker profile displays a sample verification badge, experience, and skill list.',
    icon: ShieldCheck,
  },
  {
    title: 'Convenient Booking',
    badge: '7-Step Guided Flow',
    description: 'Fast Rapido-inspired booking workflow built for desktop and mobile devices.',
    icon: Clock,
  },
  {
    title: 'Transparent Estimated Pricing',
    badge: 'Upfront Demo Estimates',
    description: 'See estimated starting charges and demo platform fees before confirming.',
    icon: BadgeIndianRupee,
  },
  {
    title: 'Service Status Updates',
    badge: 'Simulated Timeline',
    description: 'Track every stage from Pending and Accepted to In Progress and Completed.',
    icon: Activity,
  },
  {
    title: 'Customer Reviews',
    badge: 'Sample Feedback',
    description: 'Review completed bookings with star ratings and read sample customer notes.',
    icon: Star,
  },
  {
    title: 'Multiple Service Categories',
    badge: '10 Home Categories',
    description: 'From electrical and plumbing fixes to RO purifiers, painting, and pest control.',
    icon: Layers,
  },
]

export function HomePage() {
  const { services, workers } = useBooking()
  const navigate = useNavigate()

  const [locationInput, setLocationInput] = useState('Indiranagar')
  const [serviceQuery, setServiceQuery] = useState('')

  const popularServices = services.filter((s) => s.popular).slice(0, 8)
  const onlineWorkerCount = workers.filter((w) => w.isOnline).length

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const matched = services.find((s) =>
      s.name.toLowerCase().includes(serviceQuery.trim().toLowerCase())
    )
    const params = new URLSearchParams()
    if (matched) params.set('service', matched.id)
    else if (serviceQuery.trim()) params.set('q', serviceQuery.trim())
    if (locationInput.trim()) params.set('area', locationInput.trim())
    navigate(`/customer/book-service?${params.toString()}`)
  }

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-surface-subtle pb-16 pt-10 sm:pb-20 sm:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy + Search */}
            <MotionDiv
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-electric-200 bg-electric-50 px-3.5 py-1 text-xs font-semibold text-electric-700">
                <Sparkles className="h-3.5 w-3.5" />
                On-Demand Home Services • Interactive Demo
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-5xl lg:leading-[1.12]">
                Find Trusted Professionals for Every Home Service
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Book reliable electricians, plumbers, carpenters and other home service
                professionals near you.
              </p>

              {/* Booking Quick Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 rounded-2xl border border-slate-200 bg-white p-3 shadow-card sm:p-4"
              >
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="relative sm:col-span-5">
                    <label htmlFor="hero-location" className="sr-only">
                      Service Area Location
                    </label>
                    <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-electric-600" />
                    <input
                      id="hero-location"
                      list="demo-areas"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder="Enter area (e.g. Indiranagar)"
                      className="input-base pl-10"
                    />
                    <datalist id="demo-areas">
                      {DEMO_SERVICE_AREAS.map((area) => (
                        <option key={area} value={area} />
                      ))}
                    </datalist>
                  </div>

                  <div className="relative sm:col-span-5">
                    <label htmlFor="hero-service" className="sr-only">
                      Search Home Service
                    </label>
                    <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="hero-service"
                      list="demo-services-list"
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder="What do you need? (Electrician, Plumber...)"
                      className="input-base pl-10"
                    />
                    <datalist id="demo-services-list">
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.name} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-2">
                    <button type="submit" className="btn-primary h-full w-full whitespace-nowrap px-4">
                      Book Now
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link to="/customer/book-service" className="btn-primary px-6 py-3">
                  Book Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#services" className="btn-secondary px-6 py-3">
                  Explore Services
                </a>
                <Link
                  to="/worker/login"
                  className="text-sm font-semibold text-navy-700 underline-offset-4 hover:text-electric-600 hover:underline ml-1"
                >
                  Open Worker Portal →
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-lg font-extrabold text-navy-900">
                    {onlineWorkerCount} Online Now
                  </p>
                  <p className="text-xs text-slate-500">Sample pros ready in demo</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-navy-900">
                    {services.length} Categories
                  </p>
                  <p className="text-xs text-slate-500">All essential home repairs</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-lg font-extrabold text-navy-900">Upfront Estimates</p>
                  <p className="text-xs text-slate-500">Clear demo pricing breakdown</p>
                </div>
              </div>
            </MotionDiv>

            {/* Right Hero Illustration Card */}
            <MotionDiv
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl border border-slate-200 bg-navy-900 p-6 text-white shadow-card-hover sm:p-8">
                <div className="flex items-center justify-between border-b border-navy-700 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                      Instant Dispatch Preview (Demo)
                    </p>
                    <p className="mt-1 text-lg font-bold">Your Home. Our Priority.</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Demo Live
                  </span>
                </div>

                {/* Custom SVG Home & Tools Visual */}
                <div className="my-6 flex items-center justify-center rounded-2xl bg-navy-800/80 p-6">
                  <svg
                    viewBox="0 0 320 180"
                    className="h-44 w-full max-w-xs"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Home service professionals illustration"
                  >
                    <rect x="20" y="150" width="280" height="8" rx="4" fill="#334E68" />
                    <path
                      d="M72 86L160 24L248 86V150H72V86Z"
                      fill="#1E293B"
                      stroke="#3B82F6"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M56 94L160 18L264 94"
                      stroke="#60A5FA"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect x="138" y="102" width="44" height="48" rx="6" fill="#2563EB" />
                    <circle cx="172" cy="126" r="3" fill="#FFFFFF" />
                    <rect x="92" y="96" width="30" height="26" rx="4" fill="#0F172A" stroke="#60A5FA" strokeWidth="2" />
                    <rect x="198" y="96" width="30" height="26" rx="4" fill="#0F172A" stroke="#60A5FA" strokeWidth="2" />
                    <circle cx="258" cy="46" r="24" fill="#2563EB" />
                    <path
                      d="M249 46L255 52L268 39"
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Sample Mini Cards */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-navy-800 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric-600 font-bold text-white">
                        RS
                      </span>
                      <div>
                        <p className="text-sm font-semibold">Rajesh Sharma • Electrician</p>
                        <p className="text-xs text-slate-300">Sample 4.9★ • Indiranagar</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-electric-300">Est. ₹349</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-navy-700 bg-navy-950/60 px-4 py-2.5 text-xs text-slate-300">
                    <span>Simulated Status: Worker On The Way → In Progress</span>
                    <span className="font-semibold text-emerald-400">Synced</span>
                  </div>
                </div>
              </div>
            </MotionDiv>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES SECTION */}
      <section id="services" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
                Popular Services
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                Home Services You Can Book in Minutes
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Browse our most requested categories. All displayed starting prices are demo
                estimates for transparent planning.
              </p>
            </div>
            <Link to="/customer/services" className="btn-secondary shrink-0">
              View All {services.length} Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularServices.map((service) => (
              <div key={service.id} className="card-interactive flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-electric-50 text-electric-600">
                      <ServiceIcon name={service.iconName} className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-navy-700">
                      Demo Estimate
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-navy-900">{service.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                      Starts at (Demo Est.)
                    </p>
                    <p className="text-base font-extrabold text-navy-900">
                      {formatCurrency(service.demoStartingPrice)}
                    </p>
                  </div>
                  <Link
                    to={`/customer/book-service?service=${service.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-electric-50 px-3.5 py-2 text-xs font-bold text-electric-700 transition-colors hover:bg-electric-600 hover:text-white"
                  >
                    Explore
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-surface-muted py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
              How It Works
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Four Simple Steps to a Fixed Home
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Designed for speed and clarity—just like booking an on-demand ride, tailored for
              home maintenance.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const StepIcon = item.icon
              return (
                <div key={item.step} className="card-base relative p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
                      <StepIcon className="h-5 w-5 text-electric-400" />
                    </span>
                    <span className="text-2xl font-extrabold text-slate-200">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE FIXLYPM */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
              Why Choose FixlyPM?
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Built Around Reliability &amp; Clarity
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const ItemIcon = item.icon
              return (
                <div key={item.title} className="card-base p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                      <ItemIcon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-navy-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* BECOME A WORKER SECTION */}
      <section className="bg-navy-900 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-semibold text-electric-300">
                <Briefcase className="h-3.5 w-3.5" />
                For Service Professionals
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Grow Your Business with FixlyPM
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Join our demo professional network to receive local customer service requests,
                toggle your availability anytime, and manage jobs end-to-end.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Flexible Work Availability</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Go Online or Offline in one click to control incoming requests.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Access Customer Requests</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      View problem details, area, schedule, and estimated pay before accepting.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <Activity className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Guided Job Management</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Update travel, arrival, service progress, and completion cleanly.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Earnings Overview (Demo)</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Review daily, weekly, and monthly sample earnings from completed jobs.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/worker/register" className="btn-primary px-6 py-3">
                  Join as a Worker
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/worker/login"
                  className="inline-flex items-center justify-center rounded-xl border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  Worker Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-navy-700 bg-navy-800 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                  Worker Portal Preview (Demo)
                </p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between rounded-xl bg-navy-900 p-4">
                    <span className="text-sm font-semibold">Availability Status</span>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                      Online • Accepting Jobs
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-navy-900 p-4">
                      <p className="text-xs text-slate-400">Sample Monthly Est.</p>
                      <p className="mt-1 text-xl font-extrabold text-white">₹28,450</p>
                    </div>
                    <div className="rounded-xl bg-navy-900 p-4">
                      <p className="text-xs text-slate-400">Sample Rating</p>
                      <p className="mt-1 text-xl font-extrabold text-amber-400">4.9 ★</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">
                    * Sample figures shown for demonstration purposes only; not actual earnings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (SAMPLE CONTENT) */}
      <section className="bg-surface-subtle py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600">
                Sample Customer Stories
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                How FixlyPM Works in Everyday Scenarios
              </h2>
            </div>
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
              Sample Demo Content — Not Real Customer Reviews
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <div key={item.id} className="card-base flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">“{item.quote}”</p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-navy-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.area} • {item.service}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

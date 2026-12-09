import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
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
  PhoneCall,
  Mic,
  BellRing,
  Camera,
  Phone,
  Navigation,
} from 'lucide-react'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { SAMPLE_TESTIMONIALS } from '../../data/mockUsers'
import { SERVICE_NAMES_TA } from '../../i18n/translations'
import { getServiceAccentClass } from '../../utils/serviceColors'
import { ServiceIcon } from '../../components/common/ServiceIcon'

const MotionDiv = motion.div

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
    description: 'Compare nearby online pros by verified rating, experience, and price estimate.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Confirm your booking',
    description: 'Enter your service address, use live GPS if enabled, choose a slot, and submit.',
    icon: CheckCircle2,
  },
  {
    step: '04',
    title: 'Verify OTP & complete',
    description: 'Follow status updates and share your 4-digit Completion OTP when work finishes.',
    icon: Activity,
  },
]

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Verified Worker Profiles',
    badge: 'Trusted Pros',
    description: 'Every professional profile highlights verified credentials, experience, and skills.',
    icon: ShieldCheck,
  },
  {
    title: 'OTP-Verified Completion',
    badge: 'Secure Closure',
    description: 'Jobs are marked completed only after entering the customer’s 4-digit Completion OTP.',
    icon: CheckCircle2,
  },
  {
    title: 'Transparent Pricing',
    badge: 'Upfront Estimates',
    description: 'See estimated starting charges and platform fees clearly before confirming.',
    icon: BadgeIndianRupee,
  },
  {
    title: 'Live Service & GPS Tracking',
    badge: 'Real-Time Updates',
    description: 'Track every stage from Accepted and On The Way to In Progress and Completed.',
    icon: Activity,
  },
  {
    title: 'Customer Reviews',
    badge: 'Verified Feedback',
    description: 'Review completed bookings with star ratings and read genuine household feedback.',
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
  const { language, t } = usePreferences()
  const navigate = useNavigate()

  const [locationInput, setLocationInput] = useState('')
  const [serviceQuery, setServiceQuery] = useState('')

  const popularServices = services.filter((s) => s.popular).slice(0, 8)
  const onlineWorkerCount = workers.filter((w) => w.isOnline).length
  const verifiedWorkerCount = workers.filter(
    (w) => w.demoVerified || w.verificationStatus === 'verified'
  ).length
  const activeNeighborhoods = Array.from(
    new Set(
      workers
        .map((w) => (w.serviceArea || '').split(',')[0]?.trim())
        .filter(Boolean)
    )
  )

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
      <section className="hero-surface-bg bg-dot-grid relative overflow-hidden bg-surface-subtle pb-16 pt-10 dark:bg-navy-950 sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-electric-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy + Search */}
            <MotionDiv
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-electric-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-electric-700 shadow-sm backdrop-blur-sm dark:border-electric-500/30 dark:bg-navy-900/90 dark:text-electric-300">
                <Sparkles className="h-3.5 w-3.5 text-electric-600" />
                {t('heroBadge')}
              </div>

              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-5xl lg:leading-[1.1]">
                {t('heroTitle')}{' '}
                <span className="bg-gradient-to-r from-electric-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                  Nearby &amp; Verified.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {t('heroSubtitle')}
              </p>

              {/* Booking Quick Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xl shadow-navy-900/5 backdrop-blur-md dark:border-navy-700/80 dark:bg-navy-900/95 sm:p-4"
              >
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="relative sm:col-span-5">
                    <label htmlFor="hero-location" className="sr-only">
                      Service Area Location
                    </label>
                    <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-electric-600" />
                    <input
                      id="hero-location"
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
                      placeholder="Enter your area or city"
                      className="input-base pl-10"
                    />
                  </div>

                  <div className="relative sm:col-span-5">
                    <label htmlFor="hero-service" className="sr-only">
                      Search Home Service
                    </label>
                    <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="hero-service"
                      list="services-autocomplete-list"
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder="What do you need? (Electrician, Plumber...)"
                      className="input-base pl-10"
                    />
                    <datalist id="services-autocomplete-list">
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.name} />
                      ))}
                    </datalist>
                  </div>

                  <div className="sm:col-span-2">
                    <button type="submit" className="btn-primary h-full w-full whitespace-nowrap px-4">
                      {t('heroBookNow')}
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link to="/customer/book-service" className="btn-primary px-6 py-3">
                  {t('heroBookNow')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/customer/book-service?mode=callback"
                  className="btn-secondary px-5 py-3"
                >
                  <PhoneCall className="h-4 w-4 text-electric-600" />
                  Voice / Call-Back Booking
                </Link>
                <Link
                  to="/worker/login"
                  className="ml-1 text-sm font-semibold text-navy-700 underline-offset-4 hover:text-electric-600 hover:underline dark:text-electric-300"
                >
                  {t('heroWorkerLink')}
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-6 dark:border-navy-800 sm:grid-cols-3">
                <div>
                  <p className="text-lg font-extrabold text-navy-900 dark:text-white">
                    {onlineWorkerCount > 0 ? `${onlineWorkerCount} Online Now` : 'Live Dispatch'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {verifiedWorkerCount > 0
                      ? `${verifiedWorkerCount} ID-verified neighborhood pros`
                      : 'Local neighborhood specialists'}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-navy-900 dark:text-white">
                    {activeNeighborhoods.length > 0
                      ? `${activeNeighborhoods.length} Local Areas`
                      : `${services.length} Categories`}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeNeighborhoods.length > 0
                      ? activeNeighborhoods.slice(0, 3).join(', ')
                      : 'Hyper-local community coverage'}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-lg font-extrabold text-navy-900 dark:text-white">
                    OTP-Secured Jobs
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Verified job completion
                  </p>
                </div>
              </div>
            </MotionDiv>

            {/* Right Hero Interactive Live Dispatch Card */}
            <MotionDiv
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 p-6 text-white shadow-2xl shadow-navy-950/30 sm:p-7">
                <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-electric-500/20 blur-2xl" />

                <div className="relative flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
                      Live Neighborhood Dispatch
                    </p>
                    <p className="mt-1 text-lg font-extrabold">{t('brandTagline')}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>

                {/* Live Dispatch Flow Showcase */}
                <div className="relative my-5 space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-cyan-300">1. Issue + Voice &amp; Photo</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                        GPS Auto-Filled
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-navy-950/70 px-2.5 py-1 text-[11px]">
                        <Camera className="h-3.5 w-3.5 text-electric-400" />
                        Fault Photo
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-navy-950/70 px-2.5 py-1 text-[11px]">
                        <Mic className="h-3.5 w-3.5 text-emerald-400" />
                        Voice / Call-Back
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-electric-400/30 bg-electric-600/15 p-3.5 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">2. ID-Verified Technician</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                        <Navigation className="h-3 w-3" />
                        0.8 km away
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-indigo-600 text-xs font-extrabold text-white">
                          FX
                        </span>
                        <div>
                          <p className="text-xs font-bold text-white">Local Pro Dispatched</p>
                          <p className="text-[11px] text-slate-300">Direct Call • WhatsApp • SMS</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-navy-950">
                        <Phone className="h-3 w-3" />
                        Call Pro
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-navy-950/70 px-4 py-3 text-xs">
                    <div>
                      <p className="font-bold text-white">3. On-Site Quote &amp; OTP Seal</p>
                      <p className="text-[11px] text-slate-400">After-work photo + digital receipt</p>
                    </div>
                    <span className="rounded-lg bg-electric-500/20 px-2.5 py-1 font-mono text-xs font-extrabold tracking-widest text-electric-300 ring-1 ring-electric-400/30">
                      OTP ✓
                    </span>
                  </div>
                </div>

                {/* Highlight Pills */}
                <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center text-[11px]">
                  <div className="rounded-xl bg-white/5 px-2 py-2">
                    <p className="font-extrabold text-white">0% Fee</p>
                    <p className="text-slate-400">Direct Quote</p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-2 py-2">
                    <p className="font-extrabold text-emerald-300">ID Checked</p>
                    <p className="text-slate-400">Verified Pros</p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-2 py-2">
                    <p className="font-extrabold text-cyan-300">தமிழ் / EN</p>
                    <p className="text-slate-400">Bilingual UI</p>
                  </div>
                </div>
              </div>
            </MotionDiv>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES SECTION */}
      <section id="services" className="bg-white py-16 dark:bg-navy-900 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
                {t('popularServicesEyebrow')}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
                {t('popularServicesTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {t('popularServicesSubtitle')}
              </p>
            </div>
            <Link to="/customer/services" className="btn-secondary shrink-0">
              {t('viewAllServices')} ({services.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularServices.map((service) => {
              const displayName =
                language === 'ta' ? SERVICE_NAMES_TA[service.id] || service.name : service.name
              return (
                <div key={service.id} className="card-interactive flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${getServiceAccentClass(
                          service.id
                        )}`}
                      >
                        <ServiceIcon name={service.iconName} className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-semibold text-navy-700 dark:bg-navy-800 dark:text-slate-300">
                        {service.estimatedDuration}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-navy-900 dark:text-white">
                      {displayName}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {service.shortDescription}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-navy-800">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Pricing
                      </p>
                      <p className="text-xs font-bold text-navy-900 dark:text-white">
                        Confirmed by Pro
                      </p>
                    </div>
                    <Link
                      to={`/customer/book-service?service=${service.id}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-electric-50 px-3.5 py-2 text-xs font-bold text-electric-700 transition-colors hover:bg-electric-600 hover:text-white dark:bg-electric-500/20 dark:text-electric-300 dark:hover:bg-electric-600 dark:hover:text-white"
                    >
                      {t('explore')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-surface-muted py-16 dark:bg-navy-950 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
              {t('howItWorksEyebrow')}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
              {t('howItWorksTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Designed for speed and clarity—from service selection to OTP-verified job closure.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const StepIcon = item.icon
              return (
                <div key={item.step} className="card-interactive relative p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-electric-700 text-white shadow-sm dark:from-electric-600 dark:to-indigo-600">
                      <StepIcon className="h-5 w-5 text-electric-300 dark:text-white" />
                    </span>
                    <span className="rounded-lg bg-surface-muted px-2.5 py-1 font-mono text-sm font-extrabold text-electric-700 dark:bg-navy-800 dark:text-electric-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE FIXLYPM */}
      <section className="bg-white py-16 dark:bg-navy-900 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
              {t('whyChooseEyebrow')}
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
              {t('whyChooseTitle')}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const ItemIcon = item.icon
              return (
                <div key={item.title} className="card-base p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-electric-50 text-electric-600 dark:bg-electric-500/15 dark:text-electric-300">
                      <ItemIcon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold text-navy-700 dark:bg-navy-800 dark:text-slate-300">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* BECOME A WORKER SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-electric-500/15 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-semibold text-electric-300">
                <Briefcase className="h-3.5 w-3.5" />
                {t('workerSectionBadge')}
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
                {t('workerSectionTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Join FixlyPM to receive nearby customer requests across one or all service categories,
                manage your own schedule, and grow your daily earnings.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Flexible Work Availability</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Go Online or Offline in one tap to control incoming requests.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Multi-Service Access</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Choose specific skills or all home service categories during signup.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <Activity className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">OTP-Verified Job Closure</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Update travel, arrival, work progress, and close cleanly with customer OTP.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-navy-800/80 p-4">
                  <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
                  <div>
                    <h3 className="text-sm font-bold">Clear Earnings Overview</h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Review daily, weekly, and monthly earnings across completed jobs.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/worker/register" className="btn-primary px-6 py-3">
                  {t('workerSectionJoin')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/worker/login"
                  className="inline-flex items-center justify-center rounded-xl border border-navy-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
                >
                  {t('workerSectionSignIn')}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-navy-700 bg-navy-800 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-electric-400">
                  Worker Console Highlights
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
                      <p className="text-xs text-slate-400">Direct Customer Calls</p>
                      <p className="mt-1 text-base font-extrabold text-white">One-Tap Call</p>
                    </div>
                    <div className="rounded-xl bg-navy-900 p-4">
                      <p className="text-xs text-slate-400">Job Verification</p>
                      <p className="mt-1 text-base font-extrabold text-amber-400">OTP Secured</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY ACCESSIBILITY & HYPER-LOCAL IMPACT STRIP */}
      <section className="border-y border-slate-200 bg-white py-10 dark:border-navy-800 dark:bg-navy-900">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
            <BellRing className="h-5 w-5 text-electric-600" />
            <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
              Instant Worker Mobile Alerts
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Sound &amp; browser push alerts plus 1-tap WhatsApp/SMS notifications so technicians never
              miss local jobs.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
              Govt ID &amp; Admin Verification
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Technicians upload Government ID &amp; certificates reviewed by Admins before earning
              the Verified Pro badge.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
            <Mic className="h-5 w-5 text-electric-600" />
            <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
              Voice Notes &amp; Easy Call-Back
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Customers can speak in Tamil/English or tap Call-Back instead of typing long forms.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
            <MapPin className="h-5 w-5 text-emerald-600" />
            <h3 className="mt-2 text-sm font-bold text-navy-900 dark:text-white">
              Hyper-Local First Matching
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Connects each neighborhood directly with nearby trusted professionals and fair
              on-site quotes.
            </p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-surface-subtle py-16 dark:bg-navy-950 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
                {t('testimonialsEyebrow')}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
                {t('testimonialsTitle')}
              </h2>
            </div>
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
                  <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    “{item.quote}”
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4 dark:border-navy-800">
                  <p className="text-sm font-bold text-navy-900 dark:text-white">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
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

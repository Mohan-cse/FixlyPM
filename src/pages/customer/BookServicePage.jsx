import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Calendar,
  Clock,
  Upload,
  Star,
  ShieldCheck,
  Zap,
  AlertCircle,
  Sparkles,
  Navigation,
  KeyRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { TIME_SLOTS } from '../../utils/constants'
import { formatCurrency, formatDate, getTodayInputDate } from '../../utils/formatters'
import { ServiceIcon } from '../../components/common/ServiceIcon'
import { WorkerAvatar } from '../../components/common/WorkerAvatar'

const STEPS = [
  'Service',
  'Problem',
  'Location',
  'Schedule',
  'Worker',
  'Summary',
  'Confirmed',
]

export function BookServicePage() {
  const [searchParams] = useSearchParams()
  const { currentUser } = useAuth()
  const { services, workers, createBooking } = useBooking()
  const { liveCoords, requestCurrentLocation, locating, setLiveLocationEnabled } = usePreferences()

  const preselectedServiceId = searchParams.get('service') || ''
  const preselectedWorkerId = searchParams.get('worker') || ''
  const preselectedArea = searchParams.get('area') || currentUser?.address?.area || ''

  const [step, setStep] = useState(preselectedServiceId ? 2 : 1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [createdBooking, setCreatedBooking] = useState(null)

  const [form, setForm] = useState({
    serviceId: preselectedServiceId || services[0]?.id || 'electrician',
    serviceSubType: '',
    problemDescription: '',
    additionalRequirements: '',
    imageAttachmentName: '',
    imagePreviewUrl: '',
    building: currentUser?.address?.building || '',
    street: currentUser?.address?.street || '',
    area: preselectedArea,
    city: currentUser?.address?.city || '',
    pinCode: currentUser?.address?.pinCode || '',
    directions: currentUser?.address?.directions || '',
    coords: liveCoords || null,
    scheduledDate: getTodayInputDate(),
    scheduledTime: TIME_SLOTS[1],
    isAsap: false,
    requestedWorkerId: preselectedWorkerId || '',
  })

  const selectedService = useMemo(
    () => services.find((s) => s.id === form.serviceId) || services[0],
    [services, form.serviceId]
  )

  const matchingWorkers = useMemo(() => {
    return workers.filter(
      (w) => w.serviceId === form.serviceId || (w.serviceIds || []).includes(form.serviceId)
    )
  }, [workers, form.serviceId])

  const selectedWorker = useMemo(
    () => workers.find((w) => w.id === form.requestedWorkerId) || null,
    [workers, form.requestedWorkerId]
  )

  const estimatedServiceCharge =
    selectedWorker?.estimatedPrice || selectedService?.demoStartingPrice || 299
  const platformFee = 49
  const estimatedTotal = estimatedServiceCharge + platformFee

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const previewUrl = URL.createObjectURL(file)
    setForm((prev) => ({
      ...prev,
      imageAttachmentName: file.name,
      imagePreviewUrl: previewUrl,
    }))
  }

  const handleUseLiveGps = async () => {
    setError('')
    const res = await requestCurrentLocation()
    if (res.ok && res.coords) {
      setLiveLocationEnabled(true)
      setForm((prev) => ({
        ...prev,
        coords: res.coords,
        directions: prev.directions || `Live GPS: ${res.coords.lat}, ${res.coords.lng}`,
      }))
    } else if (res.error) {
      setError(res.error)
    }
  }

  const validateCurrentStep = () => {
    setError('')
    if (step === 1 && !form.serviceId) {
      setError('Please select a service category to proceed.')
      return false
    }
    if (step === 2) {
      if (form.problemDescription.trim().length < 10) {
        setError('Please describe the problem in at least 10 characters.')
        return false
      }
    }
    if (step === 3) {
      if (!form.building.trim() || !form.street.trim() || !form.area.trim() || !form.city.trim()) {
        setError('Please fill in building, street, area, and city.')
        return false
      }
      if (!/^\d{6}$/.test(form.pinCode.trim())) {
        setError('Please enter a valid 6-digit PIN code.')
        return false
      }
    }
    if (step === 4) {
      const todayStr = getTodayInputDate()
      if (!form.isAsap && (!form.scheduledDate || form.scheduledDate < todayStr)) {
        setError('Please choose today or a future date.')
        return false
      }
      if (!form.isAsap && !form.scheduledTime) {
        setError('Please select a preferred time slot.')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    setStep((prev) => Math.min(prev + 1, 6))
  }

  const handleBack = () => {
    setError('')
    setStep((prev) => Math.max(prev - 1, 1))
  }

  const handleConfirmBooking = async () => {
    setError('')
    setSubmitting(true)
    try {
      const booking = await createBooking({
        customerId: currentUser.id,
        customerName: currentUser.name,
        serviceId: form.serviceId,
        serviceName: selectedService?.name,
        problemDescription: form.serviceSubType
          ? `[${form.serviceSubType}] ${form.problemDescription.trim()}`
          : form.problemDescription.trim(),
        additionalRequirements: form.additionalRequirements.trim(),
        imageAttachmentName: form.imageAttachmentName,
        address: {
          building: form.building.trim(),
          street: form.street.trim(),
          area: form.area.trim(),
          city: form.city.trim(),
          pinCode: form.pinCode.trim(),
          directions: form.directions.trim(),
          coords: form.coords || liveCoords || null,
        },
        scheduledDate: form.isAsap ? getTodayInputDate() : form.scheduledDate,
        scheduledTime: form.isAsap ? 'ASAP Priority Slot' : form.scheduledTime,
        isAsap: form.isAsap,
        requestedWorkerId: form.requestedWorkerId || null,
      })

      setCreatedBooking(booking)
      setStep(7)
    } catch (err) {
      setError(err.message || 'Could not create booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          Book a Home Service
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Complete the steps below to dispatch your request to nearby verified professionals.
        </p>
      </div>

      {/* Stepper Indicator */}
      <div className="card-base p-4">
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1
            const isActive = step === stepNum
            const isCompleted = step > stepNum
            return (
              <div key={label} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors sm:h-8 sm:w-8 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isActive
                        ? 'bg-electric-600 text-white'
                        : 'bg-slate-100 text-slate-500 dark:bg-navy-800 dark:text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : stepNum}
                </div>
                <span
                  className={`mt-1 hidden text-[11px] font-semibold sm:block ${
                    isActive
                      ? 'text-electric-700 dark:text-electric-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP CONTENT */}
      <div className="card-base p-6 sm:p-8">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Step 1: Select a Service Category
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Choose the type of home professional you need.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {services.map((srv) => {
                const isSelected = form.serviceId === srv.id
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        serviceId: srv.id,
                        serviceSubType: '',
                        requestedWorkerId: '',
                      }))
                    }
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-electric-600 bg-electric-50/60 ring-2 ring-electric-500/20 dark:bg-electric-600/20'
                        : 'border-slate-200 bg-white hover:border-electric-300 dark:border-navy-700 dark:bg-navy-950'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-electric-100 text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
                      <ServiceIcon name={srv.iconName} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-navy-900 dark:text-white">{srv.name}</p>
                        <span className="text-xs font-bold text-electric-700 dark:text-electric-300">
                          Est. {formatCurrency(srv.demoStartingPrice)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {srv.shortDescription}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Step 2: Describe Your {selectedService?.name} Issue
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Provide clear details so the professional arrives prepared.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Service Type / Common Task
              </label>
              <select
                value={form.serviceSubType}
                onChange={(e) => setForm({ ...form, serviceSubType: e.target.value })}
                className="input-base"
              >
                <option value="">General {selectedService?.name} Visit</option>
                {selectedService?.commonTasks?.map((task) => (
                  <option key={task} value={task}>
                    {task}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Problem Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.problemDescription}
                onChange={(e) => setForm({ ...form, problemDescription: e.target.value })}
                placeholder="Describe what is happening, affected rooms/appliances, and any symptoms..."
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Additional Requirements (Optional)
              </label>
              <input
                type="text"
                value={form.additionalRequirements}
                onChange={(e) => setForm({ ...form, additionalRequirements: e.target.value })}
                placeholder="e.g. Bring ladder, 16A switch, call at gate..."
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Optional Problem Photo
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-surface-subtle p-4 text-sm font-medium text-slate-600 hover:border-electric-400 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300">
                <Upload className="h-4 w-4 text-electric-600" />
                <span>
                  {form.imageAttachmentName
                    ? `Selected: ${form.imageAttachmentName}`
                    : 'Choose an image file'}
                </span>
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              {form.imagePreviewUrl && (
                <img
                  src={form.imagePreviewUrl}
                  alt="Attached problem preview"
                  className="mt-3 h-28 rounded-xl border border-slate-200 object-cover dark:border-navy-700"
                />
              )}
            </div>
          </div>
        )}

        {/* STEP 3: LOCATION + LIVE GPS */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                  Step 3: Enter Service Location
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Enter your street address and optionally attach live GPS coordinates.
                </p>
              </div>
              <button
                type="button"
                onClick={handleUseLiveGps}
                disabled={locating}
                className="btn-secondary px-3 py-2 text-xs"
              >
                <Navigation className="h-3.5 w-3.5 text-electric-600" />
                {locating ? 'Detecting GPS...' : 'Use Live GPS Location'}
              </button>
            </div>

            {form.coords && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <span>
                  <MapPin className="mr-1 inline h-3.5 w-3.5" />
                  <strong>Live GPS Attached:</strong> {form.coords.lat}, {form.coords.lng}
                </span>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${form.coords.lat}&mlon=${form.coords.lng}#map=16/${form.coords.lat}/${form.coords.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold underline"
                >
                  Open Map ↗
                </a>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  House / Flat / Building Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.building}
                  onChange={(e) => setForm({ ...form, building: e.target.value })}
                  placeholder="e.g. Oakwood Residency, Flat 402"
                  className="input-base"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Street / Cross Road *
                </label>
                <input
                  type="text"
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="e.g. 12th Main Road"
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Service Area / Locality *
                </label>
                <input
                  type="text"
                  list="booking-areas"
                  required
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  placeholder="Type your locality"
                  className="input-base"
                />
                <datalist id="booking-areas">
                  {DEMO_SERVICE_AREAS.map((area) => (
                    <option key={area} value={area} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Chennai / Bengaluru"
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  PIN Code (6 digits) *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={form.pinCode}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })}
                  placeholder="600001"
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Additional Directions (Optional)
                </label>
                <input
                  type="text"
                  value={form.directions}
                  onChange={(e) => setForm({ ...form, directions: e.target.value })}
                  placeholder="Landmark or gate instructions"
                  className="input-base"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Step 4: Choose Preferred Schedule
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a date and time slot, or pick ASAP for priority dispatch.
              </p>
            </div>

            <div className="rounded-2xl border border-electric-200 bg-electric-50/50 p-4 dark:border-electric-500/30 dark:bg-electric-500/10">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.isAsap}
                  onChange={(e) => setForm({ ...form, isAsap: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-navy-900 dark:text-white">
                    <Zap className="h-4 w-4 text-electric-600" />
                    Request ASAP Priority Service
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Dispatches your request for today&apos;s earliest available slot.
                  </p>
                </div>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Preferred Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="date"
                    min={getTodayInputDate()}
                    disabled={form.isAsap}
                    value={form.isAsap ? getTodayInputDate() : form.scheduledDate}
                    onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                    className="input-base pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Preferred Time Slot
                </label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <select
                    disabled={form.isAsap}
                    value={form.scheduledTime}
                    onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                    className="input-base pl-10"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5 */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Step 5: Choose Your {selectedService?.name} Professional
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Select a specific online professional or send to all available pros nearby.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setForm({ ...form, requestedWorkerId: '' })}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                !form.requestedWorkerId
                  ? 'border-electric-600 bg-electric-50/70 ring-2 ring-electric-500/20 dark:bg-electric-600/20'
                  : 'border-slate-200 hover:border-electric-300 dark:border-navy-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-electric-400">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-navy-900 dark:text-white">
                    Request Any Available Professional
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Fastest match — notifies all online {selectedService?.name} professionals.
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-navy-900 dark:text-white">
                Est. {formatCurrency(selectedService?.demoStartingPrice)}
              </span>
            </button>

            <div className="space-y-3">
              {matchingWorkers.map((worker) => {
                const isSelected = form.requestedWorkerId === worker.id
                return (
                  <button
                    key={worker.id}
                    type="button"
                    disabled={!worker.isOnline}
                    onClick={() => setForm({ ...form, requestedWorkerId: worker.id })}
                    className={`flex w-full flex-col justify-between gap-4 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                      !worker.isOnline
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-navy-800 dark:bg-navy-950'
                        : isSelected
                          ? 'border-electric-600 bg-electric-50/70 ring-2 ring-electric-500/20 dark:bg-electric-600/20'
                          : 'border-slate-200 bg-white hover:border-electric-300 dark:border-navy-700 dark:bg-navy-950'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <WorkerAvatar worker={worker} size="md" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-navy-900 dark:text-white">{worker.name}</p>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            {worker.sampleRating}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {worker.profession} • {worker.experienceYears} yrs exp • {worker.serviceArea}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {worker.isOnline ? 'Online & available for request' : 'Currently offline'}
                        </p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-base font-extrabold text-navy-900 dark:text-white">
                        {formatCurrency(worker.estimatedPrice)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Est. charge</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 6 */}
        {step === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">
                Step 6: Review Booking Summary
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Verify your details and estimated charges before confirming.
              </p>
            </div>

            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-surface-subtle p-5 dark:border-navy-700 dark:bg-navy-950 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Service</p>
                <p className="mt-1 font-bold text-navy-900 dark:text-white">
                  {selectedService?.name}
                </p>
                {form.serviceSubType && (
                  <p className="text-xs text-electric-700 dark:text-electric-300">
                    {form.serviceSubType}
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Professional</p>
                <p className="mt-1 font-bold text-navy-900 dark:text-white">
                  {selectedWorker ? selectedWorker.name : 'Any Available Online Professional'}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-400">Problem Description</p>
                <p className="mt-1 text-sm text-navy-800 dark:text-slate-200">
                  {form.problemDescription}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Service Address</p>
                <p className="mt-1 text-sm text-navy-800 dark:text-slate-200">
                  {form.building}, {form.street}, {form.area}, {form.city} - {form.pinCode}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-slate-400">Schedule</p>
                <p className="mt-1 text-sm font-semibold text-navy-800 dark:text-slate-200">
                  {form.isAsap
                    ? `Today (${formatDate(getTodayInputDate())}) • ASAP Priority`
                    : `${formatDate(form.scheduledDate)} • ${form.scheduledTime}`}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5 dark:border-navy-700">
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                Estimated Cost Breakdown
              </h3>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Estimated Service Charge</span>
                  <span className="font-semibold text-navy-900 dark:text-white">
                    {formatCurrency(estimatedServiceCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Platform Fee</span>
                  <span className="font-semibold text-navy-900 dark:text-white">
                    {formatCurrency(platformFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-navy-900 dark:border-navy-700 dark:text-white">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(estimatedTotal)}</span>
                </div>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-electric-600" />
                Pay via Cash or UPI to the service professional after OTP-verified completion.
              </p>
            </div>
          </div>
        )}

        {/* STEP 7: CONFIRMATION + COMPLETION OTP */}
        {step === 7 && createdBooking && (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-4 inline-block rounded-full bg-electric-50 px-3 py-1 font-mono text-xs font-bold text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
              Booking ID: {createdBooking.bookingId}
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-navy-900 dark:text-white">
              Booking Request Confirmed!
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
              Your {createdBooking.serviceName} request is live and visible to nearby available
              professionals.
            </p>

            {createdBooking.completionOtp && (
              <div className="mx-auto mt-5 max-w-md rounded-2xl border border-electric-200 bg-electric-50 p-4 dark:border-electric-500/30 dark:bg-electric-500/10">
                <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric-700 dark:text-electric-300">
                  <KeyRound className="h-4 w-4" />
                  Your Job Completion OTP
                </p>
                <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.25em] text-navy-900 dark:text-white">
                  {createdBooking.completionOtp}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Share this 4-digit OTP with your worker only after the job is finished.
                </p>
              </div>
            )}

            <div className="mx-auto mt-5 max-w-md space-y-1.5 rounded-2xl border border-slate-200 bg-surface-subtle p-4 text-left text-xs dark:border-navy-700 dark:bg-navy-950">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Status:</span>
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  {createdBooking.bookingStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Schedule:</span>
                <span className="font-semibold text-navy-900 dark:text-white">
                  {formatDate(createdBooking.scheduledDate)} • {createdBooking.scheduledTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Estimated Total:</span>
                <span className="font-bold text-navy-900 dark:text-white">
                  {formatCurrency(createdBooking.estimatedPrice)}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to={`/customer/booking/${createdBooking.bookingId}`} className="btn-primary">
                Track Booking Status
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/customer/bookings" className="btn-secondary">
                View My Bookings
              </Link>
            </div>
          </div>
        )}

        {/* Step Navigation Buttons */}
        {step < 7 && (
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-navy-800">
            {step > 1 ? (
              <button type="button" onClick={handleBack} className="btn-secondary">
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 6 ? (
              <button type="button" onClick={handleNext} className="btn-primary">
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmBooking}
                className="btn-primary px-6"
              >
                {submitting ? 'Confirming...' : 'Confirm Booking'}
                <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

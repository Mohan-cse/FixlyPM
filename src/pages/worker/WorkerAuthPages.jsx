import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  MapPin,
  CheckSquare,
  Upload,
  KeyRound,
  Mail,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { usePreferences } from '../../context/PreferencesContext'
import { FixlyLogo } from '../../components/common/FixlyLogo'
import { compressImageFileToDataUrl } from '../../utils/imageUtils'

export function WorkerLoginPage() {
  const {
    loginWorker,
    loginAsDemoWorker,
    requestPasswordReset,
    resendConfirmationEmail,
    isSupabaseConfigured,
  } = useAuth()
  const { t } = usePreferences()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [notice, setNotice] = useState('')
  const [showForgot, setShowForgot] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [sendingReset, setSendingReset] = useState(false)

  const from = location.state?.from?.pathname || '/worker/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setErrorCode('')
    setNotice('')
    setSubmitting(true)
    const res = await loginWorker({ identifier, password })
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      setErrorCode(res.code || '')
      return
    }
    navigate(from, { replace: true })
  }

  const handleSendReset = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setSendingReset(true)
    const res = await requestPasswordReset(resetEmail || identifier)
    setSendingReset(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setNotice(res.message)
    setShowForgot(false)
  }

  const handleResendConfirm = async () => {
    setError('')
    setNotice('')
    setSendingReset(true)
    const res = await resendConfirmationEmail(identifier)
    setSendingReset(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setNotice(res.message)
  }

  const handleQuickWorker = () => {
    const res = loginAsDemoWorker('wrk-101')
    if (res.ok) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="hero-surface-bg bg-dot-grid flex min-h-[82vh] items-center justify-center bg-navy-950 px-4 py-12 text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={false} />
          </Link>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-semibold text-electric-300">
            <Briefcase className="h-3.5 w-3.5" />
            Service Professional Portal
          </span>
          <h1 className="mt-3 text-2xl font-extrabold">{t('navWorkerLogin')}</h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage availability, accept nearby customer bookings, and complete jobs via OTP.
          </p>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-xl sm:p-8">
          {notice && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-medium text-red-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              {isSupabaseConfigured && (errorCode === 'invalid_credentials' || errorCode === 'email_not_confirmed') && (
                <div className="mt-2.5 flex flex-wrap gap-2 pl-6">
                  {errorCode === 'email_not_confirmed' ? (
                    <button
                      type="button"
                      disabled={sendingReset}
                      onClick={handleResendConfirm}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-100 hover:bg-red-500/30"
                    >
                      <Mail className="h-3 w-3" />
                      Resend Confirmation Email
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(identifier)
                          setShowForgot(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 text-[11px] font-bold text-red-100 hover:bg-red-500/30"
                      >
                        <KeyRound className="h-3 w-3" />
                        Reset Password
                      </button>
                      <Link
                        to="/worker/register"
                        className="inline-flex items-center gap-1 rounded-lg bg-electric-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-electric-700"
                      >
                        Create Worker Account →
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {showForgot && isSupabaseConfigured && (
            <form
              onSubmit={handleSendReset}
              className="mb-5 space-y-3 rounded-xl border border-electric-500/30 bg-navy-950 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-white">Reset Password via Email</p>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full rounded-xl border border-navy-700 bg-navy-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingReset}
                className="btn-primary w-full py-2 text-xs"
              >
                <Mail className="h-3.5 w-3.5" />
                {sendingReset ? 'Sending Reset Link...' : 'Send Password Reset Link'}
              </button>
            </form>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="wrk-id" className="mb-1.5 block text-sm font-semibold text-slate-200">
                Email Address
              </label>
              <input
                id="wrk-id"
                type="email"
                autoComplete="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="wrk-pw" className="mb-1.5 block text-sm font-semibold text-slate-200">
                Password
              </label>
              <div className="relative">
                <input
                  id="wrk-pw"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Signing In...' : 'Login to Worker Portal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {!isSupabaseConfigured && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-navy-800" />
                <span className="text-xs font-medium text-slate-400">QUICK ACCESS</span>
                <div className="h-px flex-1 bg-navy-800" />
              </div>

              <button
                type="button"
                onClick={handleQuickWorker}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-700 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
              >
                <Briefcase className="h-4 w-4 text-electric-400" />
                Continue as Rajesh Sharma (Electrician)
              </button>
            </>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <Link to="/customer/login" className="hover:text-white">
              Customer Login?
            </Link>
            {isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => {
                  setResetEmail(identifier)
                  setShowForgot((prev) => !prev)
                }}
                className="hover:text-white"
              >
                Forgot password?
              </button>
            )}
            <Link to="/worker/register" className="font-bold text-electric-400 hover:underline">
              Register as a Worker →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export function WorkerRegisterPage() {
  const { registerWorker } = useAuth()
  const { services } = useBooking()
  const { requestAddressFromGps, locating } = usePreferences()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    profession: 'Home Service Professional',
    experienceYears: '2',
    location: '',
    liveLocation: null,
    idProofName: '',
    idProofDataUrl: '',
    tradeCertName: '',
    tradeCertDataUrl: '',
    whatsappAlertsEnabled: true,
    selectedServiceIds: services[0]?.id ? [services[0].id] : ['electrician'],
  })
  const [showPassword, setShowPassword] = useState(false)
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [processingDoc, setProcessingDoc] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const allSelected =
    services.length > 0 && services.every((srv) => form.selectedServiceIds.includes(srv.id))

  const toggleService = (id) => {
    setForm((prev) => {
      const exists = prev.selectedServiceIds.includes(id)
      const next = exists
        ? prev.selectedServiceIds.filter((s) => s !== id)
        : [...prev.selectedServiceIds, id]
      return { ...prev, selectedServiceIds: next }
    })
  }

  const toggleAllServices = () => {
    setForm((prev) => ({
      ...prev,
      selectedServiceIds: allSelected ? [] : services.map((s) => s.id),
    }))
  }

  const handleDetectLocation = async () => {
    setError('')
    const res = await requestAddressFromGps()
    if (!res.ok) {
      setError(res.error || 'Could not detect live location.')
      return
    }
    const readable =
      res.address?.formattedLocation ||
      [res.address?.area, res.address?.city, res.address?.pinCode].filter(Boolean).join(', ') ||
      res.address?.displayName ||
      ''
    setForm((prev) => ({
      ...prev,
      location:
        readable ||
        (res.coords ? `GPS: ${res.coords.lat}, ${res.coords.lng}` : prev.location),
      liveLocation: res.coords || prev.liveLocation,
    }))
  }

  const handleDocUpload = async (fieldPrefix, file) => {
    if (!file) return
    setProcessingDoc(true)
    try {
      const dataUrl = await compressImageFileToDataUrl(file)
      setForm((prev) => ({
        ...prev,
        [`${fieldPrefix}Name`]: file.name,
        [`${fieldPrefix}DataUrl`]: dataUrl,
      }))
    } finally {
      setProcessingDoc(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }
    if (!form.location.trim()) {
      setError('Please enter your work location or area.')
      return
    }
    if (form.selectedServiceIds.length === 0) {
      setError('Please select at least one service (or click Select All Services).')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!acceptedPolicy) {
      setError('Please accept the FixlyPM Privacy Policy and Terms & Conditions.')
      return
    }

    setSubmitting(true)
    const res = await registerWorker({
      fullName: form.fullName,
      email: form.email,
      mobile: form.mobile,
      password: form.password,
      serviceId: form.selectedServiceIds[0],
      serviceIds: form.selectedServiceIds,
      profession: form.profession,
      experienceYears: form.experienceYears,
      serviceArea: form.location,
      idProofName: form.idProofName,
      idProofDataUrl: form.idProofDataUrl,
      tradeCertName: form.tradeCertName,
      tradeCertDataUrl: form.tradeCertDataUrl,
      whatsappAlertsEnabled: form.whatsappAlertsEnabled,
      liveLocation: form.liveLocation,
    })
    setSubmitting(false)

    if (!res.ok) {
      setError(res.error)
      return
    }

    if (res.requiresEmailConfirm) {
      setSuccess(res.message)
      return
    }

    setSuccess('Worker account created! Redirecting to your Worker Console...')
    setTimeout(() => navigate('/worker/dashboard', { replace: true }), 800)
  }

  return (
    <div className="hero-surface-bg bg-dot-grid bg-navy-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={false} />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold sm:text-3xl">
            Worker Registration — Join FixlyPM
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Enter your location and select the services you offer (including All Services access).
          </p>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-electric-500/30 bg-electric-600/10 p-4 text-xs text-electric-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
            <div>
              <p className="font-bold text-white">Quick Onboarding &amp; Multi-Service Access</p>
              <p className="mt-0.5 text-slate-300">
                Type your work location freely and select individual services or grant access to all
                available service categories.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-medium text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Suresh Kumar"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
                placeholder="10-digit number"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Profession Title
              </label>
              <input
                type="text"
                required
                value={form.profession}
                onChange={(e) => setForm({ ...form, profession: e.target.value })}
                placeholder="e.g. Multi-Service Technician"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Years of Experience
              </label>
              <input
                type="number"
                min="0"
                max="50"
                required
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-500 focus:outline-none"
              />
            </div>

            {/* Worker Location (Free Text Typing + GPS) */}
            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="block text-sm font-semibold text-slate-200">
                  Worker Location (Type your city / area)
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={locating}
                  className="inline-flex items-center gap-1 rounded-lg bg-navy-800 px-2.5 py-1 text-xs font-semibold text-electric-300 hover:bg-navy-700"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {locating ? 'Locating...' : 'Use Live GPS'}
                </button>
              </div>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Type your exact work area, town, or city..."
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            {/* Service Access Multi-Select + All Services Option */}
            <div className="sm:col-span-2">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-sm font-semibold text-slate-200">
                  Service Access ({form.selectedServiceIds.length} / {services.length} selected)
                </label>
                <button
                  type="button"
                  onClick={toggleAllServices}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    allSelected
                      ? 'bg-emerald-500 text-navy-950'
                      : 'bg-electric-600 text-white hover:bg-electric-700'
                  }`}
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                  {allSelected ? 'All Services Selected ✓' : 'Select All Services'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {services.map((srv) => {
                  const checked = form.selectedServiceIds.includes(srv.id)
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => toggleService(srv.id)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        checked
                          ? 'border-electric-500 bg-electric-600/20 text-white'
                          : 'border-navy-700 bg-navy-950 text-slate-300 hover:border-navy-500'
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-electric-400 bg-electric-500 text-white'
                            : 'border-navy-600'
                        }`}
                      >
                        {checked && '✓'}
                      </span>
                      <span className="truncate">{srv.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Identity & Trade Certificate Verification Upload */}
            <div className="space-y-3 rounded-2xl border border-navy-700 bg-navy-950/70 p-4 sm:col-span-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <p className="text-sm font-bold text-white">
                  Identity &amp; Safety Verification (Recommended)
                </p>
              </div>
              <p className="text-xs text-slate-400">
                Upload a photo of your Government ID (Aadhaar / Driving License / Voter ID) and any
                trade certificate to receive the Verified Pro trust badge for households.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-navy-600 bg-navy-900 px-3 py-2.5 text-xs text-slate-200 hover:border-electric-400">
                  <span className="flex items-center gap-2 truncate">
                    <Upload className="h-4 w-4 shrink-0 text-electric-400" />
                    <span className="truncate">
                      {form.idProofName ? `ID: ${form.idProofName}` : 'Upload Govt ID Photo'}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleDocUpload('idProof', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-navy-600 bg-navy-900 px-3 py-2.5 text-xs text-slate-200 hover:border-electric-400">
                  <span className="flex items-center gap-2 truncate">
                    <Upload className="h-4 w-4 shrink-0 text-electric-400" />
                    <span className="truncate">
                      {form.tradeCertName
                        ? `Cert: ${form.tradeCertName}`
                        : 'Trade Certificate (Optional)'}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleDocUpload('tradeCert', e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={form.whatsappAlertsEnabled}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, whatsappAlertsEnabled: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-navy-600 accent-electric-500"
                />
                Enable instant mobile / WhatsApp job alerts for nearby bookings
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-navy-700 dark:bg-navy-800/40 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={acceptedPolicy}
                  onChange={(e) => setAcceptedPolicy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                />
                <span>
                  I agree to the{' '}
                  <Link
                    to="/privacy"
                    className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
                  >
                    Privacy Policy
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/terms"
                    className="font-semibold text-electric-600 hover:underline dark:text-electric-400"
                  >
                    Terms & Conditions
                  </Link>{' '}
                  (including ID/certificate verification and service location matching).
                </span>
              </label>
            </div>

            <div className="pt-2 sm:col-span-2">
              <button
                type="submit"
                disabled={submitting || processingDoc}
                className="btn-primary w-full py-3"
              >
                {submitting
                  ? 'Creating Worker Account...'
                  : processingDoc
                    ? 'Preparing Verification Document...'
                    : 'Create Worker Account'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            Already registered as a FixlyPM worker?{' '}
            <Link to="/worker/login" className="font-bold text-electric-400 hover:underline">
              Worker Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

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
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useBooking } from '../../context/BookingContext'
import { DEMO_SERVICE_AREAS } from '../../data/services'
import { FixlyLogo } from '../../components/common/FixlyLogo'

export function WorkerLoginPage() {
  const { loginWorker, loginAsDemoWorker, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from?.pathname || '/worker/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await loginWorker({ identifier, password })
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate(from, { replace: true })
  }

  const handleDemoWorker = () => {
    const res = loginAsDemoWorker('wrk-101')
    if (res.ok) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-navy-950 px-4 py-12 text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={false} />
          </Link>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-semibold text-electric-300">
            <Briefcase className="h-3.5 w-3.5" />
            Service Professional Portal
          </span>
          <h1 className="mt-3 text-2xl font-extrabold">Worker Sign In</h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage availability, accept nearby customer bookings, and track jobs.
          </p>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-xl sm:p-8">
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-navy-700 bg-navy-800/80 p-3.5 text-xs text-slate-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-electric-400" />
            <span>
              {isSupabaseConfigured ? (
                <>
                  <strong>Supabase Live Auth:</strong> Sign in with your registered worker email and
                  password.
                </>
              ) : (
                <>
                  <strong>Demo Auth Notice:</strong> Frontend-only demo login. No real passwords
                  are stored in LocalStorage.
                </>
              )}
            </span>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs font-medium text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="wrk-id" className="mb-1.5 block text-sm font-semibold text-slate-200">
                Email or Mobile Number
              </label>
              <input
                id="wrk-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="rajesh.worker@fixlypm.demo or 9800011001"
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
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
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
                <span className="text-xs font-medium text-slate-400">OR QUICK DEMO</span>
                <div className="h-px flex-1 bg-navy-800" />
              </div>

              <button
                type="button"
                onClick={handleDemoWorker}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-700 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-700"
              >
                <Briefcase className="h-4 w-4 text-electric-400" />
                One-Click Demo Worker (Rajesh • Electrician)
              </button>
            </>
          )}

          <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
            <Link to="/customer/login" className="hover:text-white">
              Customer Login?
            </Link>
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
  const { registerWorker, isSupabaseConfigured } = useAuth()
  const { services } = useBooking()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    serviceId: services[0]?.id || 'electrician',
    profession: 'Certified Electrician',
    experienceYears: '3',
    serviceArea: DEMO_SERVICE_AREAS[0],
    description: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleServiceChange = (serviceId) => {
    const srv = services.find((s) => s.id === serviceId)
    setForm((prev) => ({
      ...prev,
      serviceId,
      profession: srv ? `${srv.name} Specialist` : prev.profession,
    }))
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
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.description.trim().length < 15) {
      setError('Please add a brief professional description (at least 15 characters).')
      return
    }

    setSubmitting(true)
    const res = await registerWorker({
      fullName: form.fullName,
      email: form.email,
      mobile: form.mobile,
      password: form.password,
      serviceId: form.serviceId,
      profession: form.profession,
      experienceYears: form.experienceYears,
      serviceArea: form.serviceArea,
      description: form.description,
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

    setSuccess(
      isSupabaseConfigured
        ? 'Worker profile created in Supabase! Redirecting...'
        : 'Demo worker onboarding complete! Assigned "Demo Verified (Sample)" status. Redirecting...'
    )
    setTimeout(() => navigate('/worker/dashboard', { replace: true }), 800)
  }

  return (
    <div className="bg-navy-950 px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={false} />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold sm:text-3xl">
            Professional Onboarding — Join FixlyPM
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Create your worker profile to receive simulated booking requests in your service area.
          </p>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900 p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-electric-500/30 bg-electric-600/10 p-4 text-xs text-electric-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-electric-400" />
            <div>
              <p className="font-bold text-white">Demo Verification Status Notice</p>
              <p className="mt-0.5 text-slate-300">
                New demo workers receive a sample &ldquo;Demo Verified&rdquo; label for frontend
                testing. No real background check or identity verification occurs here.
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
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="worker@example.com"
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
                Service Category
              </label>
              <select
                value={form.serviceId}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-500 focus:outline-none"
              >
                {services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name}
                  </option>
                ))}
              </select>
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
                placeholder="e.g. Senior Electrician"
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

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Primary Service Area
              </label>
              <select
                value={form.serviceArea}
                onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:border-electric-500 focus:outline-none"
              >
                {DEMO_SERVICE_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-slate-200">
                Short Professional Description
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your specialization, tools, and typical home repair jobs..."
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500 focus:outline-none"
              />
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

            <div className="pt-2 sm:col-span-2">
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting
                  ? 'Creating Worker Account...'
                  : isSupabaseConfigured
                    ? 'Complete Worker Onboarding'
                    : 'Complete Worker Onboarding (Demo)'}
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

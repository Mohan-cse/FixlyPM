import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, UserCheck, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { FixlyLogo } from '../../components/common/FixlyLogo'

export function CustomerLoginPage() {
  const { loginCustomer, loginAsDemoCustomer, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const fromState = location.state?.from
  const from = fromState
    ? `${fromState.pathname}${fromState.search || ''}`
    : '/customer/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await loginCustomer({ identifier, password, rememberMe })
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    navigate(from, { replace: true })
  }

  const handleDemoSignIn = () => {
    const res = loginAsDemoCustomer()
    if (res.ok) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-surface-subtle px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-900">Customer Sign In</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your bookings, track service professionals, and manage your home profile.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-electric-200 bg-electric-50 p-3.5 text-xs text-electric-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
            <span>
              {isSupabaseConfigured ? (
                <>
                  <strong>Supabase Live Auth:</strong> Sign in with your registered customer email
                  and password.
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
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="cust-id" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Email or Mobile Number
              </label>
              <input
                id="cust-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="aarav.customer@fixlypm.demo or 9900011001"
                className="input-base"
              />
            </div>

            <div>
              <label htmlFor="cust-pw" className="mb-1.5 block text-sm font-semibold text-navy-800">
                Password
              </label>
              <div className="relative">
                <input
                  id="cust-pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="input-base pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-navy-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                />
                Remember demo session
              </label>
              <Link to="/worker/login" className="text-xs font-semibold text-electric-600 hover:underline">
                Worker Login?
              </Link>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Signing In...' : 'Login to Customer Portal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {!isSupabaseConfigured && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-slate-400">OR QUICK DEMO</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button type="button" onClick={handleDemoSignIn} className="btn-secondary w-full">
                <UserCheck className="h-4 w-4 text-electric-600" />
                One-Click Demo Customer (Aarav Mehta)
              </button>
            </>
          )}

          <p className="mt-5 text-center text-sm text-slate-600">
            New to FixlyPM?{' '}
            <Link to="/customer/register" className="font-bold text-electric-600 hover:underline">
              Create Customer Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export function CustomerRegisterPage() {
  const { registerCustomer, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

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

    setSubmitting(true)
    const res = await registerCustomer({
      fullName: form.fullName,
      email: form.email,
      mobile: form.mobile,
      password: form.password,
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
        ? 'Account created! Redirecting to your customer dashboard...'
        : 'Demo customer account created! Redirecting to your dashboard...'
    )
    setTimeout(() => navigate('/customer/dashboard', { replace: true }), 700)
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-surface-subtle px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-900">Create Customer Account</h1>
          <p className="mt-1 text-sm text-slate-600">
            Book trusted home services in minutes with transparent demo estimates.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">Full Name</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Rohan Sharma"
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">Mobile Number</label>
              <input
                type="tel"
                required
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
                placeholder="10-digit mobile number"
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="input-base pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-navy-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="input-base"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting
                ? 'Creating Account...'
                : isSupabaseConfigured
                  ? 'Create Customer Account'
                  : 'Register Demo Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have a customer account?{' '}
            <Link to="/customer/login" className="font-bold text-electric-600 hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

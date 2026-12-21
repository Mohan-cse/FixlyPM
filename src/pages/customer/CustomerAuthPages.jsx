import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle, UserCheck, KeyRound, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreferences } from '../../context/PreferencesContext'
import { FixlyLogo } from '../../components/common/FixlyLogo'

export function CustomerLoginPage() {
  const {
    loginCustomer,
    loginAsDemoCustomer,
    requestPasswordReset,
    resendConfirmationEmail,
    isSupabaseConfigured,
  } = useAuth()
  const { theme, t } = usePreferences()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [notice, setNotice] = useState('')
  const [showForgot, setShowForgot] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [sendingReset, setSendingReset] = useState(false)

  const fromState = location.state?.from
  const from = fromState
    ? `${fromState.pathname}${fromState.search || ''}`
    : '/customer/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setErrorCode('')
    setNotice('')
    setSubmitting(true)
    const res = await loginCustomer({ identifier, password, rememberMe })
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

  const handleQuickSignIn = () => {
    const res = loginAsDemoCustomer()
    if (res.ok) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="hero-surface-bg bg-dot-grid flex min-h-[82vh] items-center justify-center bg-surface-subtle px-4 py-12 dark:bg-navy-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={theme !== 'dark'} />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-900 dark:text-white">
            {t('navCustomerLogin')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Access your bookings, track service professionals, and manage your home profile.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          {notice && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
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
                      className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800 hover:bg-red-200 dark:bg-red-500/20 dark:text-red-200"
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
                        className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-800 hover:bg-red-200 dark:bg-red-500/20 dark:text-red-200"
                      >
                        <KeyRound className="h-3 w-3" />
                        Reset Password
                      </button>
                      <Link
                        to="/customer/register"
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-navy-900 shadow-sm hover:bg-slate-100 dark:bg-navy-900 dark:text-white"
                      >
                        Create Customer Account →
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
              className="mb-5 space-y-3 rounded-xl border border-electric-200 bg-electric-50/70 p-4 dark:border-electric-500/30 dark:bg-electric-500/10"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-navy-900 dark:text-white">
                  Reset Password via Email
                </p>
                <button
                  type="button"
                  onClick={() => setShowForgot(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-navy-900 dark:text-slate-300"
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
                className="input-base text-xs"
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
              <label
                htmlFor="cust-id"
                className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200"
              >
                Email Address
              </label>
              <input
                id="cust-id"
                type="email"
                autoComplete="email"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@gmail.com"
                className="input-base"
              />
            </div>

            <div>
              <label
                htmlFor="cust-pw"
                className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="cust-pw"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-base pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-navy-700 dark:hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-500"
                />
                Keep me signed in
              </label>
              <div className="flex items-center gap-3">
                {isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(identifier)
                      setShowForgot((prev) => !prev)
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-electric-600 dark:text-slate-300"
                  >
                    Forgot password?
                  </button>
                )}
                <Link
                  to="/worker/login"
                  className="text-xs font-semibold text-electric-600 hover:underline dark:text-electric-400"
                >
                  Worker Login?
                </Link>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Signing In...' : 'Login to Customer Portal'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {!isSupabaseConfigured && (
            <>
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200 dark:bg-navy-700" />
                <span className="text-xs font-medium text-slate-400">QUICK ACCESS</span>
                <div className="h-px flex-1 bg-slate-200 dark:bg-navy-700" />
              </div>

              <button type="button" onClick={handleQuickSignIn} className="btn-secondary w-full">
                <UserCheck className="h-4 w-4 text-electric-600" />
                Continue as Aarav Mehta
              </button>
            </>
          )}

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
            New to FixlyPM?{' '}
            <Link
              to="/customer/register"
              className="font-bold text-electric-600 hover:underline dark:text-electric-400"
            >
              Create Customer Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export function CustomerRegisterPage() {
  const { registerCustomer } = useAuth()
  const { theme } = usePreferences()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  })
  const [acceptedPolicy, setAcceptedPolicy] = useState(false)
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
    if (!acceptedPolicy) {
      setError('Please accept the FixlyPM Privacy Policy and Terms & Conditions.')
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

    setSuccess('Account created! Redirecting to your customer dashboard...')
    setTimeout(() => navigate('/customer/dashboard', { replace: true }), 700)
  }

  return (
    <div className="hero-surface-bg bg-dot-grid flex min-h-[85vh] items-center justify-center bg-surface-subtle px-4 py-12 dark:bg-navy-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={theme !== 'dark'} />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-900 dark:text-white">
            Create Customer Account
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Book trusted home services in minutes with transparent pricing.
          </p>
        </div>

        <div className="card-base p-6 sm:p-8">
          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Full Name
              </label>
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
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@gmail.com"
                className="input-base"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Mobile Number
              </label>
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
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                Password
              </label>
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
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-navy-700 dark:hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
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
                (including address & optional problem media sharing for service bookings).
              </span>
            </label>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? 'Creating Account...' : 'Create Customer Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
            Already have a customer account?{' '}
            <Link
              to="/customer/login"
              className="font-bold text-electric-600 hover:underline dark:text-electric-400"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export function ResetPasswordPage() {
  const {
    isAuthenticated,
    hasAuthSession,
    isPasswordRecovery,
    userRole,
    authLoading,
    updateUserPassword,
    recoverSessionFromUrl,
    requestPasswordReset,
    logout,
  } = useAuth()
  const { theme } = usePreferences()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pastedUrl, setPastedUrl] = useState('')
  const [resendEmail, setResendEmail] = useState('')
  const [showManualRecovery, setShowManualRecovery] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const canResetNow = isAuthenticated || hasAuthSession || isPasswordRecovery

  const handleActivateUrl = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    const res = await recoverSessionFromUrl(pastedUrl)
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setSuccess(res.message)
    setPastedUrl('')
  }

  const handleResendReset = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    const res = await requestPasswordReset(resendEmail)
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setSuccess(res.message)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    const res = await updateUserPassword(password)
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error)
      return
    }
    const targetLogin = userRole === 'worker' ? '/worker/login' : '/customer/login'
    await logout()
    setSuccess(res.message)
    setTimeout(() => navigate(targetLogin, { replace: true }), 1400)
  }

  return (
    <div className="hero-surface-bg bg-dot-grid flex min-h-[80vh] items-center justify-center bg-surface-subtle px-4 py-12 dark:bg-navy-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <FixlyLogo size="lg" darkText={theme !== 'dark'} />
          </Link>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900 dark:text-white">
            {canResetNow ? 'Set a New Password' : 'Reset Your Password'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {canResetNow
              ? 'Enter your new FixlyPM password below.'
              : 'Enter your registered email address to receive a password reset link.'}
          </p>
        </div>

        <div className="card-base space-y-5 p-6 sm:p-8">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {authLoading ? (
            <p className="text-center text-xs font-medium text-slate-500">
              Checking password recovery session...
            </p>
          ) : canResetNow ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                Recovery verified! Enter your new password below.
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  New Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="input-base"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="input-base"
                />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
                {submitting ? 'Updating Password...' : 'Save New Password'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleResendReset} className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-navy-800 dark:text-slate-200">
                    Registered Email Address
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="input-base"
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 text-sm">
                  <Mail className="h-4 w-4" />
                  {submitting ? 'Sending Link...' : 'Send Password Reset Link'}
                </button>
              </form>

              <div className="border-t border-slate-100 pt-3 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => setShowManualRecovery((prev) => !prev)}
                  className="text-xs font-semibold text-slate-500 hover:text-electric-600 dark:text-slate-400 dark:hover:text-electric-400"
                >
                  {showManualRecovery
                    ? 'Hide manual recovery link option'
                    : 'Already clicked email link and it did not open automatically?'}
                </button>

                {showManualRecovery && (
                  <form onSubmit={handleActivateUrl} className="mt-3 space-y-2.5">
                    <input
                      type="text"
                      required
                      value={pastedUrl}
                      onChange={(e) => setPastedUrl(e.target.value)}
                      placeholder="Paste recovery URL from browser address bar"
                      className="input-base text-xs"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-secondary w-full py-2 text-xs"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      {submitting ? 'Verifying...' : 'Activate Recovery Link'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-between border-t border-slate-100 pt-3 text-xs dark:border-navy-800">
            <Link to="/customer/login" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
              ← Customer Login
            </Link>
            <Link to="/worker/login" className="font-semibold text-electric-600 hover:underline dark:text-electric-400">
              Worker Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, UserCheck, Briefcase, ArrowRight } from 'lucide-react'
import { FixlyLogo } from '../components/common/FixlyLogo'
import { ThemeLanguageSwitcher } from '../components/common/ThemeLanguageSwitcher'
import { PwaInstallButton } from '../components/common/PwaInstallButton'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { SUPPORT_CONFIG } from '../config/supportConfig'

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loginMenuOpen, setLoginMenuOpen] = useState(false)
  const { isAuthenticated, userRole } = useAuth()
  const { theme, t } = usePreferences()
  const location = useLocation()
  const navigate = useNavigate()

  const dashboardPath =
    userRole === 'worker'
      ? '/worker/dashboard'
      : userRole === 'admin'
        ? '/admin/dashboard'
        : '/customer/dashboard'

  const handleSectionLink = (hash) => {
    setMobileOpen(false)
    if (location.pathname !== '/') {
      navigate(`/${hash}`)
      return
    }
    const id = hash.replace('#', '')
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface text-navy-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Top Service Bar */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-electric-950 px-4 py-2 text-center text-xs font-medium text-slate-200 dark:border-b dark:border-navy-800">
        <span className="inline-flex items-center justify-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          {t('topBarNotice')}
        </span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-nav backdrop-blur-md dark:border-navy-800 dark:bg-navy-900/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <FixlyLogo size="md" darkText={theme !== 'dark'} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
            <Link
              to="/"
              className="text-sm font-semibold text-navy-700 transition-colors hover:text-electric-600 dark:text-slate-200 dark:hover:text-electric-400"
            >
              {t('navHome')}
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#services')}
              className="text-sm font-semibold text-navy-700 transition-colors hover:text-electric-600 dark:text-slate-200 dark:hover:text-electric-400"
            >
              {t('navServices')}
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#how-it-works')}
              className="text-sm font-semibold text-navy-700 transition-colors hover:text-electric-600 dark:text-slate-200 dark:hover:text-electric-400"
            >
              {t('navHowItWorks')}
            </button>
            <Link
              to="/about"
              className="text-sm font-semibold text-navy-700 transition-colors hover:text-electric-600 dark:text-slate-200 dark:hover:text-electric-400"
            >
              {t('navAbout')}
            </Link>
            <Link
              to="/contact"
              className="text-sm font-semibold text-navy-700 transition-colors hover:text-electric-600 dark:text-slate-200 dark:hover:text-electric-400"
            >
              {t('navContact')}
            </Link>
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden items-center gap-3 lg:flex">
            <PwaInstallButton />
            <ThemeLanguageSwitcher />
            {isAuthenticated ? (
              <Link to={dashboardPath} className="btn-primary">
                {t('navDashboard')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setLoginMenuOpen((prev) => !prev)}
                    onBlur={() => setTimeout(() => setLoginMenuOpen(false), 180)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-navy-800 transition-colors hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
                  >
                    {t('navLogin')}
                    <ChevronDown className="h-4 w-4 text-slate-500" />
                  </button>
                  {loginMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-card-hover dark:border-navy-700 dark:bg-navy-900">
                      <Link
                        to="/customer/login"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
                      >
                        <UserCheck className="h-4 w-4 text-electric-600" />
                        <div>
                          <p className="font-semibold">{t('navCustomerLogin')}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('navCustomerLoginSub')}
                          </p>
                        </div>
                      </Link>
                      <Link
                        to="/worker/login"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-900 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
                      >
                        <Briefcase className="h-4 w-4 text-navy-700 dark:text-electric-400" />
                        <div>
                          <p className="font-semibold">{t('navWorkerLogin')}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t('navWorkerLoginSub')}
                          </p>
                        </div>
                      </Link>
                    </div>
                  )}
                </div>

                <Link to="/worker/register" className="btn-secondary">
                  {t('navBecomeWorker')}
                </Link>
                <Link to="/customer/book-service" className="btn-primary">
                  {t('navBookService')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeLanguageSwitcher />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-navy-800 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 dark:border-navy-800 dark:bg-navy-900 lg:hidden">
            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-800 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
              >
                {t('navHome')}
              </Link>
              <button
                type="button"
                onClick={() => handleSectionLink('#services')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy-800 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
              >
                {t('navServices')}
              </button>
              <button
                type="button"
                onClick={() => handleSectionLink('#how-it-works')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-navy-800 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
              >
                {t('navHowItWorks')}
              </button>
              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-800 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
              >
                {t('navAbout')}
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-800 hover:bg-surface-muted dark:text-slate-100 dark:hover:bg-navy-800"
              >
                {t('navContact')}
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-200 pt-4 dark:border-navy-800">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  {t('navDashboard')}
                </Link>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/customer/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full text-xs"
                    >
                      {t('navCustomerLogin')}
                    </Link>
                    <Link
                      to="/worker/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn-secondary w-full text-xs"
                    >
                      {t('navWorkerLogin')}
                    </Link>
                  </div>
                  <Link
                    to="/worker/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-navy w-full"
                  >
                    {t('navBecomeWorker')}
                  </Link>
                  <Link
                    to="/customer/book-service"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    {t('navBookService')}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-navy-950 text-slate-300 dark:border-navy-800">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4">
              <FixlyLogo size="md" darkText={false} showTagline />
              <p className="text-sm leading-relaxed text-slate-400">
                On-demand home services booking platform connecting households with trusted nearby
                service professionals.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="hover:text-white">
                    About FixlyPM
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('#services')}
                    className="hover:text-white"
                  >
                    Services Directory
                  </button>
                </li>
                <li>
                  <Link to="/customer/book-service" className="hover:text-white">
                    Book a Service
                  </Link>
                </li>
                <li>
                  <Link to="/worker/register" className="hover:text-white">
                    Worker Registration
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Support &amp; Legal</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/contact" className="hover:text-white">
                    Help & Contact Support
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-white">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/admin/login" className="text-slate-400 hover:text-white">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Contact Information
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  Email:{' '}
                  <a
                    href={`mailto:${SUPPORT_CONFIG.email}`}
                    className="text-slate-200 underline decoration-slate-500 underline-offset-2 hover:text-white"
                  >
                    {SUPPORT_CONFIG.email}
                  </a>
                </li>
                <li>Support Hours: 8:00 AM – 9:00 PM IST</li>
                <li>Service Coverage: Multiple City Zones</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} FixlyPM. {t('brandTagline')}</p>
            <p>OTP-verified service completion &amp; live GPS tracking support.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

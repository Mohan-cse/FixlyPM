import { useState, useEffect, useRef, useMemo } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Inbox,
  Briefcase,
  IndianRupee,
  Bell,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Power,
  BellRing,
  LifeBuoy,
} from 'lucide-react'
import { FixlyLogo } from '../components/common/FixlyLogo'
import { ThemeLanguageSwitcher } from '../components/common/ThemeLanguageSwitcher'
import { PwaInstallButton } from '../components/common/PwaInstallButton'
import { useAuth } from '../context/AuthContext'
import { useBooking } from '../context/BookingContext'
import { useNotifications } from '../context/NotificationContext'
import { usePreferences } from '../context/PreferencesContext'
import { getWorkerPendingRequests, getOtherOpenPendingRequests } from '../utils/bookingFilters'
import {
  getPushPermissionState,
  playBookingAlertChime,
  requestBrowserPushPermission,
  sendBrowserPushNotification,
} from '../utils/alertUtils'

export function WorkerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pushState, setPushState] = useState(() => getPushPermissionState())
  const { currentUser, logout } = useAuth()
  const { bookings, toggleWorkerAvailability } = useBooking()
  const { getNotificationsForUser } = useNotifications()
  const { t } = usePreferences()
  const navigate = useNavigate()
  const seenIdsRef = useRef(new Set())
  const initializedRef = useRef(false)

  const matchingPending = useMemo(
    () => [
      ...getWorkerPendingRequests(bookings, currentUser),
      ...getOtherOpenPendingRequests(bookings, currentUser),
    ],
    [bookings, currentUser]
  )
  const pendingMatchingCount = matchingPending.length

  useEffect(() => {
    const currentIds = matchingPending.map((b) => b.bookingId)
    if (!initializedRef.current) {
      currentIds.forEach((id) => seenIdsRef.current.add(id))
      if (bookings.length > 0) initializedRef.current = true
      return
    }
    const newlyArrived = matchingPending.filter((b) => !seenIdsRef.current.has(b.bookingId))
    if (newlyArrived.length > 0) {
      newlyArrived.forEach((b) => seenIdsRef.current.add(b.bookingId))
      playBookingAlertChime()
      const first = newlyArrived[0]
      sendBrowserPushNotification({
        title: `New ${first.serviceName} Job (${first.bookingId})`,
        body: `${first.address?.area || 'Nearby'} • ${first.scheduledTime || 'ASAP'}`,
        tag: first.bookingId,
      })
    }
  }, [bookings.length, matchingPending])

  const handleEnablePush = async () => {
    const next = await requestBrowserPushPermission()
    setPushState(next)
    if (next === 'granted') {
      playBookingAlertChime()
      sendBrowserPushNotification({
        title: 'FixlyPM Alerts Enabled',
        body: 'You will hear and see instant alerts when nearby bookings arrive.',
        tag: 'fixlypm-test',
      })
    }
  }

  const unreadCount = currentUser
    ? getNotificationsForUser('worker', currentUser.id).filter((n) => !n.read).length
    : 0

  const navItems = [
    { to: '/worker/dashboard', label: t('overview'), icon: LayoutDashboard },
    { to: '/worker/requests', label: t('jobRequests'), icon: Inbox, badge: pendingMatchingCount },
    { to: '/worker/jobs', label: t('myJobs'), icon: Briefcase },
    { to: '/worker/earnings', label: t('earnings'), icon: IndianRupee },
    { to: '/worker/notifications', label: t('notifications'), icon: Bell, badge: unreadCount },
    { to: '/worker/profile', label: t('proProfile'), icon: UserCheck },
    { to: '/worker/settings', label: t('settings'), icon: Settings },
    { to: '/contact', label: 'Help & Contact', icon: LifeBuoy },
  ]

  const handleLogout = async () => {
    await logout()
    navigate('/worker/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-navy-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Dark Navy Service-Provider Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy-950 text-slate-200 dark:border-r dark:border-navy-800 lg:flex">
        <div className="flex h-16 items-center border-b border-navy-800 px-5">
          <Link to="/">
            <FixlyLogo size="sm" darkText={false} />
          </Link>
        </div>

        <div className="border-b border-navy-800 px-5 py-4">
          <span className="inline-flex rounded-full bg-electric-600/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-electric-300">
            {t('workerConsole')}
          </span>
          <p className="mt-1.5 truncate text-sm font-bold text-white">{currentUser?.name}</p>
          <p className="truncate text-xs text-slate-400">
            {currentUser?.profession} • {currentUser?.serviceArea}
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Worker Sidebar">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-electric-600 text-white'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-navy-950">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-navy-800 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-navy-900"
          >
            <LogOut className="h-4 w-4" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-950 text-slate-200 shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-navy-800 px-5">
              <FixlyLogo size="sm" darkText={false} />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800"
                aria-label="Close worker menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        isActive
                          ? 'bg-electric-600 text-white'
                          : 'text-slate-300 hover:bg-navy-800'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-navy-950">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                )
              })}
            </nav>
            <div className="border-t border-navy-800 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 hover:bg-navy-900"
              >
                <LogOut className="h-4 w-4" />
                {t('logout')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 dark:border-navy-800 dark:bg-navy-900 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="shrink-0 rounded-xl border border-slate-200 p-2 text-navy-800 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800 lg:hidden"
              aria-label="Open worker menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('workerConsole')}
              </p>
              <p className="truncate text-sm font-bold text-navy-900 dark:text-white">
                {currentUser?.profession}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <PwaInstallButton className="hidden sm:inline-flex" />
            {pushState === 'default' && (
              <button
                type="button"
                onClick={handleEnablePush}
                className="hidden items-center gap-1.5 rounded-full border border-electric-200 bg-electric-50 px-3 py-1.5 text-xs font-bold text-electric-700 hover:bg-electric-100 dark:border-electric-500/30 dark:bg-electric-500/15 dark:text-electric-300 sm:inline-flex"
              >
                <BellRing className="h-3.5 w-3.5" />
                Enable Mobile Alerts
              </button>
            )}
            <ThemeLanguageSwitcher />
            <button
              type="button"
              onClick={() => currentUser && toggleWorkerAvailability(currentUser.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold transition-colors sm:gap-2 sm:px-3.5 sm:text-xs ${
                currentUser?.isOnline
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-navy-800 dark:text-slate-300'
              }`}
            >
              <Power className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{currentUser?.isOnline ? 'Online' : 'Offline'}</span>
              <span className="hidden sm:inline">
                {currentUser?.isOnline ? t('onlineAccepting') : t('offline')}
              </span>
            </button>

            <Link
              to="/worker/notifications"
              className="relative rounded-xl border border-slate-200 p-2 text-navy-700 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800"
              aria-label="Worker Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-electric-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Wrench,
  Users,
  CalendarPlus,
  ClipboardList,
  Star,
  Bell,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  LifeBuoy,
} from 'lucide-react'
import { FixlyLogo } from '../components/common/FixlyLogo'
import { ThemeLanguageSwitcher } from '../components/common/ThemeLanguageSwitcher'
import { PwaInstallButton } from '../components/common/PwaInstallButton'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { usePreferences } from '../context/PreferencesContext'

export function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { currentUser, logout } = useAuth()
  const { getNotificationsForUser } = useNotifications()
  const { theme, liveLocationEnabled, liveCoords, t } = usePreferences()
  const navigate = useNavigate()

  const navItems = [
    { to: '/customer/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { to: '/customer/services', label: t('navServices'), icon: Wrench },
    { to: '/customer/workers', label: t('findWorkers'), icon: Users },
    { to: '/customer/book-service', label: t('bookService'), icon: CalendarPlus },
    { to: '/customer/bookings', label: t('myBookings'), icon: ClipboardList },
    { to: '/customer/reviews', label: t('reviews'), icon: Star },
    { to: '/customer/notifications', label: t('notifications'), icon: Bell },
    { to: '/customer/profile', label: t('profile'), icon: User },
    { to: '/customer/settings', label: t('settings'), icon: Settings },
    { to: '/contact', label: 'Help & Contact', icon: LifeBuoy },
  ]

  const userNotifications = currentUser
    ? getNotificationsForUser('customer', currentUser.id)
    : []
  const unreadCount = userNotifications.filter((n) => !n.read).length

  const handleLogout = async () => {
    await logout()
    navigate('/customer/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-surface-subtle text-navy-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-navy-800 dark:bg-navy-900 lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5 dark:border-navy-800">
          <Link to="/">
            <FixlyLogo size="sm" darkText={theme !== 'dark'} />
          </Link>
        </div>

        <div className="border-b border-slate-100 px-5 py-4 dark:border-navy-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-electric-600 dark:text-electric-400">
            {t('customerPortal')}
          </p>
          <p className="mt-1 truncate text-sm font-bold text-navy-900 dark:text-white">
            {currentUser?.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3 w-3 shrink-0 text-electric-600" />
            {currentUser?.address?.area || 'Service Area'}
            {currentUser?.address?.city ? `, ${currentUser.address.city}` : ''}
          </p>
          {liveLocationEnabled && liveCoords && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              GPS Live ({liveCoords.lat}, {liveCoords.lng})
            </span>
          )}
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Customer Sidebar">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-electric-50 text-electric-700 dark:bg-electric-600/20 dark:text-electric-300'
                      : 'text-slate-600 hover:bg-surface-muted hover:text-navy-900 dark:text-slate-300 dark:hover:bg-navy-800 dark:hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.to === '/customer/notifications' && unreadCount > 0 && (
                  <span className="rounded-full bg-electric-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-navy-800">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            {t('logout')}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl dark:bg-navy-900">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-navy-800">
              <FixlyLogo size="sm" darkText={theme !== 'dark'} />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-surface-muted dark:hover:bg-navy-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-slate-100 px-5 py-3 dark:border-navy-800">
              <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
                {t('customerPortal')}
              </p>
              <p className="text-sm font-bold text-navy-900 dark:text-white">{currentUser?.name}</p>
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
                          ? 'bg-electric-50 text-electric-700 dark:bg-electric-600/20 dark:text-electric-300'
                          : 'text-slate-600 hover:bg-surface-muted dark:text-slate-300 dark:hover:bg-navy-800'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.to === '/customer/notifications' && unreadCount > 0 && (
                      <span className="rounded-full bg-electric-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>
                )
              })}
            </nav>
            <div className="border-t border-slate-200 p-3 dark:border-navy-800">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" />
                {t('logout')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-navy-800 dark:bg-navy-900 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-navy-800 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800 lg:hidden"
              aria-label="Open customer menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Service Location
              </p>
              <p className="flex items-center gap-1 text-sm font-bold text-navy-900 dark:text-white">
                <MapPin className="h-3.5 w-3.5 text-electric-600" />
                {currentUser?.address?.area || 'Your Area'}
                {currentUser?.address?.city ? `, ${currentUser.address.city}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <PwaInstallButton className="hidden sm:inline-flex" />
            <ThemeLanguageSwitcher />
            <Link
              to="/customer/notifications"
              className="relative rounded-xl border border-slate-200 p-2 text-navy-700 hover:bg-surface-muted dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-electric-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link to="/customer/book-service" className="btn-primary px-3.5 py-2 text-xs sm:text-sm">
              <CalendarPlus className="h-4 w-4" />
              {t('bookService')}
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

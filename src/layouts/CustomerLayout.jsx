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
} from 'lucide-react'
import { FixlyLogo } from '../components/common/FixlyLogo'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

const NAV_ITEMS = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/services', label: 'Services', icon: Wrench },
  { to: '/customer/workers', label: 'Find Workers', icon: Users },
  { to: '/customer/book-service', label: 'Book Service', icon: CalendarPlus },
  { to: '/customer/bookings', label: 'My Bookings', icon: ClipboardList },
  { to: '/customer/reviews', label: 'Reviews', icon: Star },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'Profile', icon: User },
  { to: '/customer/settings', label: 'Settings', icon: Settings },
]

export function CustomerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { currentUser, logout } = useAuth()
  const { getNotificationsForUser } = useNotifications()
  const navigate = useNavigate()

  const userNotifications = currentUser
    ? getNotificationsForUser('customer', currentUser.id)
    : []
  const unreadCount = userNotifications.filter((n) => !n.read).length

  const handleLogout = () => {
    logout()
    navigate('/customer/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-surface-subtle text-navy-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Link to="/">
            <FixlyLogo size="sm" />
          </Link>
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-electric-600">
            Customer Portal
          </p>
          <p className="mt-1 truncate text-sm font-bold text-navy-900">{currentUser?.name}</p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
            <MapPin className="h-3 w-3 shrink-0 text-electric-600" />
            {currentUser?.address?.area || 'Indiranagar'}, {currentUser?.address?.city || 'Bengaluru'}
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Customer Sidebar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-electric-50 text-electric-700'
                      : 'text-slate-600 hover:bg-surface-muted hover:text-navy-900'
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

        <div className="border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <FixlyLogo size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-surface-muted"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-slate-100 px-5 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
                Customer Portal
              </p>
              <p className="text-sm font-bold text-navy-900">{currentUser?.name}</p>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                        isActive
                          ? 'bg-electric-50 text-electric-700'
                          : 'text-slate-600 hover:bg-surface-muted'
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
            <div className="border-t border-slate-200 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-navy-800 hover:bg-surface-muted lg:hidden"
              aria-label="Open customer menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs font-medium text-slate-500">Current Demo Location</p>
              <p className="flex items-center gap-1 text-sm font-bold text-navy-900">
                <MapPin className="h-3.5 w-3.5 text-electric-600" />
                {currentUser?.address?.area || 'Indiranagar'}, {currentUser?.address?.city || 'Bengaluru'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/customer/notifications"
              className="relative rounded-xl border border-slate-200 p-2 text-navy-700 hover:bg-surface-muted"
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
              Book Service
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

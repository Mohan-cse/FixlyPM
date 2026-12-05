import { Link, Outlet, useNavigate } from 'react-router-dom'
import { Shield, LogOut, LayoutDashboard } from 'lucide-react'
import { FixlyLogo } from '../components/common/FixlyLogo'
import { useAuth } from '../context/AuthContext'

export function AdminLayout() {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-surface-subtle text-navy-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-navy-950 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link to="/">
              <FixlyLogo size="sm" darkText={false} />
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-600/20 px-3 py-1 text-xs font-bold text-electric-300">
              <Shield className="h-3.5 w-3.5" />
              Admin Demo Console
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-300 sm:inline">{currentUser?.email}</span>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/30"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-electric-200 border-t-electric-600" />
        <p className="text-sm font-semibold text-slate-600">Checking FixlyPM session...</p>
      </div>
    </div>
  )
}

export function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, userRole, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) return <AuthLoadingScreen />

  if (!isAuthenticated) {
    const loginPath =
      allowedRole === 'worker'
        ? '/worker/login'
        : allowedRole === 'admin'
          ? '/admin/login'
          : '/customer/login'
    return <Navigate to={loginPath} state={{ from: location }} replace />
  }

  if (userRole !== allowedRole) {
    const fallbackDashboard =
      userRole === 'worker'
        ? '/worker/dashboard'
        : userRole === 'admin'
          ? '/admin/dashboard'
          : '/customer/dashboard'
    return <Navigate to={fallbackDashboard} replace />
  }

  return children
}

export function GuestOnlyRoute({ children }) {
  const { isAuthenticated, userRole, authLoading } = useAuth()

  if (authLoading) return <AuthLoadingScreen />

  if (isAuthenticated) {
    const target =
      userRole === 'worker'
        ? '/worker/dashboard'
        : userRole === 'admin'
          ? '/admin/dashboard'
          : '/customer/dashboard'
    return <Navigate to={target} replace />
  }

  return children
}

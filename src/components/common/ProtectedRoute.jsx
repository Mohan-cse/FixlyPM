import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, userRole } = useAuth()
  const location = useLocation()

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
  const { isAuthenticated, userRole } = useAuth()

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

import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { PreferencesProvider } from './context/PreferencesContext'
import { NotificationProvider } from './context/NotificationContext'
import { BookingProvider } from './context/BookingContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ProtectedRoute, GuestOnlyRoute } from './components/common/ProtectedRoute'

import { PublicLayout } from './layouts/PublicLayout'
import { CustomerLayout } from './layouts/CustomerLayout'
import { WorkerLayout } from './layouts/WorkerLayout'
import { AdminLayout } from './layouts/AdminLayout'

import { HomePage } from './pages/public/HomePage'
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/public/PublicInfoPages'
import { NotFoundPage } from './pages/public/NotFoundPage'

import { CustomerLoginPage, CustomerRegisterPage, ResetPasswordPage } from './pages/customer/CustomerAuthPages'
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage'
import { CustomerServicesPage } from './pages/customer/CustomerServicesPage'
import { WorkerListPage } from './pages/customer/WorkerListPage'
import { WorkerProfilePage } from './pages/customer/WorkerProfilePage'
import { BookServicePage } from './pages/customer/BookServicePage'
import { BookingTrackingPage } from './pages/customer/BookingTrackingPage'
import { CustomerBookingsPage } from './pages/customer/CustomerBookingsPage'
import {
  CustomerProfilePage,
  CustomerNotificationsPage,
  CustomerReviewsPage,
  CustomerSettingsPage,
} from './pages/customer/CustomerExtraPages'

import { WorkerLoginPage, WorkerRegisterPage } from './pages/worker/WorkerAuthPages'
import { WorkerDashboardPage } from './pages/worker/WorkerDashboardPage'
import { WorkerRequestsPage } from './pages/worker/WorkerRequestsPage'
import { WorkerJobsPage } from './pages/worker/WorkerJobsPage'
import { WorkerJobDetailPage } from './pages/worker/WorkerJobDetailPage'
import {
  WorkerEarningsPage,
  WorkerProfilePage as WorkerOwnProfilePage,
  WorkerNotificationsPage,
  WorkerSettingsPage,
} from './pages/worker/WorkerExtraPages'

import { AdminLoginPage, AdminDashboardPage } from './pages/admin/AdminPages'

function PasswordRecoveryRedirect() {
  const { isPasswordRecovery } = useAuth()
  const location = useLocation()
  if (isPasswordRecovery && location.pathname !== '/reset-password') {
    return <Navigate to="/reset-password" replace />
  }
  return null
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <PreferencesProvider>
        <NotificationProvider>
          <BookingProvider>
            <AuthProvider>
              <PasswordRecoveryRedirect />
              <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/help" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                {/* Auth Routes */}
                <Route
                  path="/customer/login"
                  element={
                    <GuestOnlyRoute>
                      <CustomerLoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/customer/register"
                  element={
                    <GuestOnlyRoute>
                      <CustomerRegisterPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/worker/login"
                  element={
                    <GuestOnlyRoute>
                      <WorkerLoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/worker/register"
                  element={
                    <GuestOnlyRoute>
                      <WorkerRegisterPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/admin/login"
                  element={
                    <GuestOnlyRoute>
                      <AdminLoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>

              {/* Customer Portal Routes */}
              <Route
                path="/customer"
                element={
                  <ProtectedRoute allowedRole="customer">
                    <CustomerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/customer/dashboard" replace />} />
                <Route path="dashboard" element={<CustomerDashboardPage />} />
                <Route path="services" element={<CustomerServicesPage />} />
                <Route path="workers" element={<WorkerListPage />} />
                <Route path="workers/:id" element={<WorkerProfilePage />} />
                <Route path="book-service" element={<BookServicePage />} />
                <Route path="booking/:id" element={<BookingTrackingPage />} />
                <Route path="bookings" element={<CustomerBookingsPage />} />
                <Route path="profile" element={<CustomerProfilePage />} />
                <Route path="notifications" element={<CustomerNotificationsPage />} />
                <Route path="settings" element={<CustomerSettingsPage />} />
                <Route path="reviews" element={<CustomerReviewsPage />} />
              </Route>

              {/* Worker Portal Routes */}
              <Route
                path="/worker"
                element={
                  <ProtectedRoute allowedRole="worker">
                    <WorkerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/worker/dashboard" replace />} />
                <Route path="dashboard" element={<WorkerDashboardPage />} />
                <Route path="requests" element={<WorkerRequestsPage />} />
                <Route path="jobs" element={<WorkerJobsPage />} />
                <Route path="jobs/:id" element={<WorkerJobDetailPage />} />
                <Route path="earnings" element={<WorkerEarningsPage />} />
                <Route path="profile" element={<WorkerOwnProfilePage />} />
                <Route path="notifications" element={<WorkerNotificationsPage />} />
                <Route path="settings" element={<WorkerSettingsPage />} />
              </Route>

              {/* Admin Portal Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
              </Route>

              {/* Fallback 404 */}
              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
              </Routes>
            </AuthProvider>
          </BookingProvider>
        </NotificationProvider>
      </PreferencesProvider>
    </BrowserRouter>
  )
}

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { readStorage, writeStorage, removeStorage, generateDemoId } from '../utils/storage'
import { useBooking } from './BookingContext'

const AuthContext = createContext(null)

const DEMO_ADMIN = {
  id: 'admin-1',
  name: 'FixlyPM Demo Admin',
  email: 'admin@fixlypm.demo',
  role: 'admin',
}

export function AuthProvider({ children }) {
  const {
    customers,
    workers,
    registerCustomerProfile,
    registerWorkerProfile,
    updateCustomerProfile,
    updateWorkerProfile,
  } = useBooking()

  const [session, setSession] = useState(() => readStorage('session', null))

  useEffect(() => {
    if (session) {
      writeStorage('session', session)
    } else {
      removeStorage('session')
    }
  }, [session])

  const currentUser = useMemo(() => {
    if (!session) return null
    if (session.role === 'customer') {
      return customers.find((c) => c.id === session.userId) || null
    }
    if (session.role === 'worker') {
      return workers.find((w) => w.id === session.userId) || null
    }
    if (session.role === 'admin') {
      return DEMO_ADMIN
    }
    return null
  }, [session, customers, workers])

  const userRole = currentUser ? session?.role : null

  const loginCustomer = useCallback(
    ({ identifier, password, rememberMe = true }) => {
      const cleanId = identifier.trim().toLowerCase()
      if (!cleanId || !password || password.length < 6) {
        return { ok: false, error: 'Please enter a valid email/mobile and password (min 6 characters).' }
      }

      const found = customers.find(
        (c) => c.email.toLowerCase() === cleanId || c.mobile === identifier.trim()
      )
      if (!found) {
        return {
          ok: false,
          error: 'No demo customer found with that email or mobile. Try the Demo Customer Sign-In or register.',
        }
      }

      setSession({ userId: found.id, role: 'customer', rememberMe, demoSession: true })
      return { ok: true, user: found }
    },
    [customers]
  )

  const registerCustomer = useCallback(
    ({ fullName, email, mobile }) => {
      const cleanEmail = email.trim().toLowerCase()
      const cleanMobile = mobile.trim()
      const exists = customers.some(
        (c) => c.email.toLowerCase() === cleanEmail || c.mobile === cleanMobile
      )
      if (exists) {
        return { ok: false, error: 'An account with this email or mobile already exists.' }
      }

      const newCustomer = {
        id: generateDemoId('cust').toLowerCase(),
        name: fullName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        address: {
          building: '',
          street: '',
          area: 'Indiranagar',
          city: 'Bengaluru',
          pinCode: '',
          directions: '',
        },
        createdAt: new Date().toISOString(),
      }

      registerCustomerProfile(newCustomer)
      setSession({ userId: newCustomer.id, role: 'customer', rememberMe: true, demoSession: true })
      return { ok: true, user: newCustomer }
    },
    [customers, registerCustomerProfile]
  )

  const loginWorker = useCallback(
    ({ identifier, password }) => {
      const cleanId = identifier.trim().toLowerCase()
      if (!cleanId || !password || password.length < 6) {
        return { ok: false, error: 'Please enter a valid email/mobile and password (min 6 characters).' }
      }

      const found = workers.find(
        (w) => w.email.toLowerCase() === cleanId || w.mobile === identifier.trim()
      )
      if (!found) {
        return {
          ok: false,
          error: 'No demo worker found with that email or mobile. Try Demo Worker Sign-In or register.',
        }
      }

      setSession({ userId: found.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: found }
    },
    [workers]
  )

  const registerWorker = useCallback(
    ({ fullName, email, mobile, serviceId, profession, experienceYears, serviceArea, description }) => {
      const cleanEmail = email.trim().toLowerCase()
      const cleanMobile = mobile.trim()
      const exists = workers.some(
        (w) => w.email.toLowerCase() === cleanEmail || w.mobile === cleanMobile
      )
      if (exists) {
        return { ok: false, error: 'A worker profile with this email or mobile already exists.' }
      }

      const newWorker = {
        id: generateDemoId('wrk').toLowerCase(),
        name: fullName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        serviceId,
        profession: profession.trim(),
        experienceYears: Number(experienceYears) || 1,
        serviceArea: serviceArea.trim(),
        city: 'Bengaluru (Demo)',
        description: description.trim(),
        skills: [profession.trim(), 'Home Service'],
        estimatedPrice: 349,
        sampleRating: 4.8,
        sampleReviewCount: 0,
        sampleCompletedJobs: 0,
        isOnline: true,
        demoVerified: true,
        avatarBg: 'bg-electric-600',
        sampleReviews: [],
      }

      registerWorkerProfile(newWorker)
      setSession({ userId: newWorker.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: newWorker }
    },
    [workers, registerWorkerProfile]
  )

  const loginAsDemoCustomer = useCallback(() => {
    const firstCustomer = customers[0]
    if (!firstCustomer) return { ok: false }
    setSession({ userId: firstCustomer.id, role: 'customer', rememberMe: true, demoSession: true })
    return { ok: true, user: firstCustomer }
  }, [customers])

  const loginAsDemoWorker = useCallback(
    (workerId = null) => {
      const target = workerId ? workers.find((w) => w.id === workerId) : workers[0]
      if (!target) return { ok: false }
      setSession({ userId: target.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: target }
    },
    [workers]
  )

  const loginAdminDemo = useCallback(({ email, passcode }) => {
    if (email.trim().toLowerCase() !== 'admin@fixlypm.demo' || passcode !== 'fixly-admin-demo') {
      return { ok: false, error: 'Invalid demo admin credentials.' }
    }
    setSession({ userId: DEMO_ADMIN.id, role: 'admin', rememberMe: false, demoSession: true })
    return { ok: true, user: DEMO_ADMIN }
  }, [])

  const updateCurrentProfile = useCallback(
    (updates) => {
      if (!currentUser || !userRole) return
      if (userRole === 'customer') {
        updateCustomerProfile(currentUser.id, updates)
      } else if (userRole === 'worker') {
        updateWorkerProfile(currentUser.id, updates)
      }
    },
    [currentUser, userRole, updateCustomerProfile, updateWorkerProfile]
  )

  const logout = useCallback(() => {
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userRole,
        isAuthenticated: Boolean(currentUser),
        loginCustomer,
        registerCustomer,
        loginWorker,
        registerWorker,
        loginAsDemoCustomer,
        loginAsDemoWorker,
        loginAdminDemo,
        updateCurrentProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}

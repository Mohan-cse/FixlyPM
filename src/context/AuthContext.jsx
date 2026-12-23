import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { readStorage, writeStorage, removeStorage, generateDemoId } from '../utils/storage'
import { useBooking } from './BookingContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { mapCustomerRow, mapWorkerRow } from '../lib/supabaseMappers'
import { isStorageRef, resolveSignedUrlsBatch } from '../lib/supabaseStorage'

const AuthContext = createContext(null)

const DEMO_ADMIN = {
  id: 'admin-1',
  name: 'FixlyPM Administrator',
  email: 'admin@fixlypm.com',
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

  const [session, setSession] = useState(() =>
    isSupabaseConfigured ? null : readStorage('session', null)
  )
  const [supabaseProfile, setSupabaseProfile] = useState(null)
  const [supabaseRole, setSupabaseRole] = useState(null)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [hasAuthSession, setHasAuthSession] = useState(false)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.location.hash.includes('type=recovery') ||
      window.location.search.includes('type=recovery')
    )
  })
  const pendingRoleCheckRef = useRef(null)

  useEffect(() => {
    if (isSupabaseConfigured) return
    if (session) {
      writeStorage('session', session)
    } else {
      removeStorage('session')
    }
  }, [session])

  const loadSupabaseProfile = useCallback(async (authUser, { commit = true } = {}) => {
    if (!authUser || !supabase) {
      if (commit) {
        setSupabaseProfile(null)
        setSupabaseRole(null)
        setAuthLoading(false)
      }
      return null
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (error || !profile) {
      if (commit) {
        setSupabaseProfile(null)
        setSupabaseRole(null)
        setAuthLoading(false)
      }
      return null
    }

    if (profile.role === 'worker') {
      const pendingKey = `pending_worker_docs_${(profile.email || authUser.email || '').toLowerCase()}`
      const pendingDocs = pendingKey ? readStorage(pendingKey, null) : null
      if (pendingDocs && typeof pendingDocs === 'object') {
        await updateWorkerProfile(authUser.id, pendingDocs)
        removeStorage(pendingKey)
      }

      const { data: wrk } = await supabase
        .from('worker_profiles')
        .select('*, profiles(full_name, email, mobile)')
        .eq('id', authUser.id)
        .single()
      let mappedWorker = wrk
        ? mapWorkerRow(wrk)
        : {
            id: profile.id,
            name: profile.full_name,
            email: profile.email,
            mobile: profile.mobile,
            profession: 'Service Professional',
            isOnline: true,
          }
      const docRefs = [mappedWorker.idProofDataUrl, mappedWorker.tradeCertDataUrl].filter(isStorageRef)
      if (docRefs.length > 0) {
        const signed = await resolveSignedUrlsBatch(docRefs, 3600)
        mappedWorker = {
          ...mappedWorker,
          idProofDataUrl: signed.get(mappedWorker.idProofDataUrl) || mappedWorker.idProofDataUrl,
          tradeCertDataUrl: signed.get(mappedWorker.tradeCertDataUrl) || mappedWorker.tradeCertDataUrl,
        }
      }
      if (commit) {
        setSupabaseProfile(mappedWorker)
        setSupabaseRole('worker')
        setAuthLoading(false)
      }
      return { user: mappedWorker, role: 'worker' }
    }

    if (profile.role === 'admin') {
      const adminObj = {
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        role: 'admin',
      }
      if (commit) {
        setSupabaseProfile(adminObj)
        setSupabaseRole('admin')
        setAuthLoading(false)
      }
      return { user: adminObj, role: 'admin' }
    }

    const mappedCustomer = mapCustomerRow(profile)
    if (commit) {
      setSupabaseProfile(mappedCustomer)
      setSupabaseRole('customer')
      setAuthLoading(false)
    }
    return { user: mappedCustomer, role: 'customer' }
  }, [updateWorkerProfile])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    supabase.auth.getSession().then(({ data }) => {
      setHasAuthSession(Boolean(data?.session))
      if (!pendingRoleCheckRef.current) {
        loadSupabaseProfile(data?.session?.user || null)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, supaSession) => {
      setHasAuthSession(Boolean(supaSession))
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      }
      if (pendingRoleCheckRef.current) return
      loadSupabaseProfile(supaSession?.user || null)
    })

    return () => {
      listener?.subscription?.unsubscribe()
    }
  }, [loadSupabaseProfile])

  const currentUser = useMemo(() => {
    if (isSupabaseConfigured) {
      if (supabaseRole === 'worker' && supabaseProfile) {
        const liveWorker = workers.find((w) => w.id === supabaseProfile.id)
        return liveWorker || supabaseProfile
      }
      return supabaseProfile
    }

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
  }, [session, customers, workers, supabaseProfile, supabaseRole])

  const userRole = isSupabaseConfigured ? supabaseRole : currentUser ? session?.role : null

  const loginCustomer = useCallback(
    async ({ identifier, password, rememberMe = true }) => {
      const cleanId = identifier.trim().toLowerCase()
      if (!cleanId || !password || password.length < 6) {
        return {
          ok: false,
          error: 'Please enter a valid email and password (min 6 characters).',
        }
      }

      if (isSupabaseConfigured && supabase) {
        if (!cleanId.includes('@')) {
          return {
            ok: false,
            error: 'Please sign in with your registered email address.',
          }
        }
        pendingRoleCheckRef.current = 'customer'
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanId,
            password,
          })
          if (error) {
            const msg = error.message || ''
            const lower = msg.toLowerCase()
            if (lower.includes('email not confirmed')) {
              return {
                ok: false,
                code: 'email_not_confirmed',
                error:
                  'Your email address is not confirmed yet. Check your inbox or click Resend Confirmation Email below.',
              }
            }
            return {
              ok: false,
              code: lower.includes('invalid login credentials') ? 'invalid_credentials' : undefined,
              error:
                msg === 'Invalid login credentials'
                  ? 'Invalid email or password. If you forgot your password, click "Forgot password?" below—or create a new Customer account.'
                  : msg,
            }
          }

          const loaded = await loadSupabaseProfile(data.user, { commit: false })
          if (!loaded) {
            await supabase.auth.signOut()
            return { ok: false, error: 'Profile not found. Please contact support.' }
          }
          if (loaded.role !== 'customer') {
            await supabase.auth.signOut()
            setSupabaseProfile(null)
            setSupabaseRole(null)
            return {
              ok: false,
              error: `This email is registered as a "${loaded.role}" account, not a customer. Please use the ${loaded.role} login page.`,
            }
          }
          setSupabaseProfile(loaded.user)
          setSupabaseRole(loaded.role)
          setAuthLoading(false)
          return { ok: true, user: loaded.user }
        } finally {
          pendingRoleCheckRef.current = null
        }
      }

      const found = customers.find(
        (c) => c.email.toLowerCase() === cleanId || c.mobile === identifier.trim()
      )
      if (!found) {
        return {
          ok: false,
          error: 'No customer account found with that email or mobile. Please register first.',
        }
      }

      setSession({ userId: found.id, role: 'customer', rememberMe, demoSession: true })
      return { ok: true, user: found }
    },
    [customers, loadSupabaseProfile]
  )

  const registerCustomer = useCallback(
    async ({ fullName, email, mobile, password }) => {
      const cleanEmail = email.trim().toLowerCase()
      const cleanMobile = mobile.trim()

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              role: 'customer',
              full_name: fullName.trim(),
              mobile: cleanMobile,
            },
          },
        })
        if (error) {
          const msg = error.message || ''
          return {
            ok: false,
            error: msg.toLowerCase().includes('already registered')
              ? 'This email is already registered. Please sign in or use Forgot Password to reset your password.'
              : msg,
          }
        }
        if (!data.session) {
          return {
            ok: true,
            requiresEmailConfirm: true,
            message: 'Account created! Please check your email inbox to confirm before signing in.',
          }
        }
        const loaded = await loadSupabaseProfile(data.user)
        return { ok: true, user: loaded?.user }
      }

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
          area: '',
          city: '',
          pinCode: '',
          directions: '',
        },
        createdAt: new Date().toISOString(),
      }

      registerCustomerProfile(newCustomer)
      setSession({ userId: newCustomer.id, role: 'customer', rememberMe: true, demoSession: true })
      return { ok: true, user: newCustomer }
    },
    [customers, registerCustomerProfile, loadSupabaseProfile]
  )

  const loginWorker = useCallback(
    async ({ identifier, password }) => {
      const cleanId = identifier.trim().toLowerCase()
      if (!cleanId || !password || password.length < 6) {
        return {
          ok: false,
          error: 'Please enter a valid email and password (min 6 characters).',
        }
      }

      if (isSupabaseConfigured && supabase) {
        if (!cleanId.includes('@')) {
          return {
            ok: false,
            error: 'Please sign in with your registered email address.',
          }
        }
        pendingRoleCheckRef.current = 'worker'
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: cleanId,
            password,
          })
          if (error) {
            const msg = error.message || ''
            const lower = msg.toLowerCase()
            if (lower.includes('email not confirmed')) {
              return {
                ok: false,
                code: 'email_not_confirmed',
                error:
                  'Your email address is not confirmed yet. Check your inbox or click Resend Confirmation Email below.',
              }
            }
            return {
              ok: false,
              code: lower.includes('invalid login credentials') ? 'invalid_credentials' : undefined,
              error:
                msg === 'Invalid login credentials'
                  ? 'Invalid email or password. This email is either not registered as a Worker yet, has an unconfirmed email, or uses a different password.'
                  : msg,
            }
          }

          const loaded = await loadSupabaseProfile(data.user, { commit: false })
          if (!loaded) {
            await supabase.auth.signOut()
            return { ok: false, error: 'Worker profile not found.' }
          }
          if (loaded.role !== 'worker') {
            await supabase.auth.signOut()
            setSupabaseProfile(null)
            setSupabaseRole(null)
            return {
              ok: false,
              error: `This email is registered as a "${loaded.role}" account, not a worker. Please sign in on the ${loaded.role} login page or register a new Worker account.`,
            }
          }
          setSupabaseProfile(loaded.user)
          setSupabaseRole(loaded.role)
          setAuthLoading(false)
          return { ok: true, user: loaded.user }
        } finally {
          pendingRoleCheckRef.current = null
        }
      }

      const found = workers.find(
        (w) => w.email.toLowerCase() === cleanId || w.mobile === identifier.trim()
      )
      if (!found) {
        return {
          ok: false,
          error: 'No worker account found with that email or mobile. Please register first.',
        }
      }

      setSession({ userId: found.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: found }
    },
    [workers, loadSupabaseProfile]
  )

  const registerWorker = useCallback(
    async ({
      fullName,
      email,
      mobile,
      password,
      serviceId,
      serviceIds,
      profession,
      experienceYears,
      serviceArea,
      idProofName = '',
      idProofDataUrl = '',
      tradeCertName = '',
      tradeCertDataUrl = '',
      whatsappAlertsEnabled = true,
      liveLocation = null,
    }) => {
      const cleanEmail = email.trim().toLowerCase()
      const cleanMobile = mobile.trim()
      const normalizedServiceIds =
        Array.isArray(serviceIds) && serviceIds.length > 0
          ? serviceIds
          : [serviceId || 'electrician']
      const primaryServiceId = normalizedServiceIds[0]

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              role: 'worker',
              full_name: fullName.trim(),
              mobile: cleanMobile,
              service_id: primaryServiceId,
              service_ids: normalizedServiceIds,
              profession: profession.trim(),
              experience_years: Number(experienceYears) || 1,
              service_area: serviceArea.trim(),
              description: '',
            },
          },
        })
        if (error) {
          const msg = error.message || ''
          return {
            ok: false,
            error: msg.toLowerCase().includes('already registered')
              ? 'This email is already registered. Please sign in or use Forgot Password to reset your password.'
              : msg,
          }
        }
        if (!data.session) {
          if (
            idProofDataUrl ||
            tradeCertDataUrl ||
            liveLocation ||
            whatsappAlertsEnabled !== undefined
          ) {
            writeStorage(`pending_worker_docs_${cleanEmail}`, {
              idProofName,
              idProofDataUrl,
              tradeCertName,
              tradeCertDataUrl,
              whatsappAlertsEnabled,
              liveLocation,
            })
          }
          return {
            ok: true,
            requiresEmailConfirm: true,
            message:
              'Worker account created! Please confirm your email from your inbox before signing in.',
          }
        }
        if (
          idProofDataUrl ||
          tradeCertDataUrl ||
          liveLocation ||
          whatsappAlertsEnabled !== undefined
        ) {
          await updateWorkerProfile(data.user.id, {
            idProofName,
            idProofDataUrl,
            tradeCertName,
            tradeCertDataUrl,
            whatsappAlertsEnabled,
            liveLocation,
          })
        }
        const loaded = await loadSupabaseProfile(data.user)
        return { ok: true, user: loaded?.user }
      }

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
        serviceId: primaryServiceId,
        serviceIds: normalizedServiceIds,
        profession: profession.trim(),
        experienceYears: Number(experienceYears) || 1,
        serviceArea: serviceArea.trim(),
        city: serviceArea.trim(),
        description: '',
        skills: [profession.trim(), 'Home Service'],
        estimatedPrice: 0,
        sampleRating: 4.8,
        sampleReviewCount: 0,
        sampleCompletedJobs: 0,
        isOnline: true,
        demoVerified: false,
        verificationStatus: idProofDataUrl ? 'pending' : 'pending',
        idProofName,
        idProofDataUrl,
        tradeCertName,
        tradeCertDataUrl,
        verificationNotes: '',
        whatsappAlertsEnabled: Boolean(whatsappAlertsEnabled),
        liveLocation,
        avatarBg: 'bg-electric-600',
        sampleReviews: [],
      }

      registerWorkerProfile(newWorker)
      setSession({ userId: newWorker.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: newWorker }
    },
    [workers, registerWorkerProfile, updateWorkerProfile, loadSupabaseProfile]
  )

  const loginAsDemoCustomer = useCallback(() => {
    if (isSupabaseConfigured) return { ok: false }
    const firstCustomer = customers[0]
    if (!firstCustomer) return { ok: false }
    setSession({ userId: firstCustomer.id, role: 'customer', rememberMe: true, demoSession: true })
    return { ok: true, user: firstCustomer }
  }, [customers])

  const loginAsDemoWorker = useCallback(
    (workerId = null) => {
      if (isSupabaseConfigured) return { ok: false }
      const target = workerId ? workers.find((w) => w.id === workerId) : workers[0]
      if (!target) return { ok: false }
      setSession({ userId: target.id, role: 'worker', rememberMe: true, demoSession: true })
      return { ok: true, user: target }
    },
    [workers]
  )

  const loginAdminDemo = useCallback(
    async ({ email, passcode }) => {
      if (isSupabaseConfigured && supabase) {
        pendingRoleCheckRef.current = 'admin'
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password: passcode,
          })
          if (error) {
          const msg = error.message || ''
          return {
            ok: false,
            error: msg.toLowerCase().includes('already registered')
              ? 'This email is already registered. Please sign in or use Forgot Password to reset your password.'
              : msg,
          }
        }
          const loaded = await loadSupabaseProfile(data.user, { commit: false })
          if (!loaded || loaded.role !== 'admin') {
            await supabase.auth.signOut()
            setSupabaseProfile(null)
            setSupabaseRole(null)
            return { ok: false, error: 'This account does not have admin privileges.' }
          }
          setSupabaseProfile(loaded.user)
          setSupabaseRole(loaded.role)
          setAuthLoading(false)
          return { ok: true, user: loaded.user }
        } finally {
          pendingRoleCheckRef.current = null
        }
      }

      if (email.trim().toLowerCase() !== 'admin@fixlypm.com' || passcode !== 'fixly-admin') {
        return { ok: false, error: 'Invalid administrator credentials.' }
      }
      setSession({ userId: DEMO_ADMIN.id, role: 'admin', rememberMe: false, demoSession: true })
      return { ok: true, user: DEMO_ADMIN }
    },
    [loadSupabaseProfile]
  )

  const updateCurrentProfile = useCallback(
    async (updates) => {
      if (!currentUser || !userRole) return
      if (userRole === 'customer') {
        await updateCustomerProfile(currentUser.id, updates)
        if (isSupabaseConfigured) {
          setSupabaseProfile((prev) => (prev ? { ...prev, ...updates } : prev))
        }
      } else if (userRole === 'worker') {
        await updateWorkerProfile(currentUser.id, updates)
        if (isSupabaseConfigured) {
          setSupabaseProfile((prev) => (prev ? { ...prev, ...updates } : prev))
        }
      }
    },
    [currentUser, userRole, updateCustomerProfile, updateWorkerProfile]
  )

  const requestPasswordReset = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' }
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Password reset requires live Supabase configuration.' }
    }
    const base = import.meta.env.BASE_URL || '/'
    const normalizedBase = base.endsWith('/') ? base : `${base}/`
    const redirectTo = `${window.location.origin}${normalizedBase}reset-password`
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo })
    if (error) return { ok: false, error: error.message }
    return {
      ok: true,
      message: `Password reset link sent to ${cleanEmail}. Check your inbox (and Spam folder), then click the link to set a new password.`,
    }
  }, [])

  const resendConfirmationEmail = useCallback(async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Enter your registered email address first.' }
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Verification resend requires live Supabase configuration.' }
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
    })
    if (error) return { ok: false, error: error.message }
    return {
      ok: true,
      message: `Confirmation email re-sent to ${cleanEmail}. Please open your inbox and verify.`,
    }
  }, [])

  const recoverSessionFromUrl = useCallback(
    async (rawInput) => {
      if (!isSupabaseConfigured || !supabase) {
        return { ok: false, error: 'Live Supabase configuration is required.' }
      }
      const raw = (rawInput || '').trim()
      if (!raw) {
        return { ok: false, error: 'Paste the full URL from your browser address bar.' }
      }

      try {
        const normalized = raw.startsWith('http') ? raw : `https://fixlypm.local/${raw.replace(/^[/#?]+/, '')}`
        const parsed = new URL(normalized)
        const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''))
        const queryParams = parsed.searchParams

        const errorDesc = hashParams.get('error_description') || queryParams.get('error_description')
        if (errorDesc) {
          return { ok: false, error: decodeURIComponent(errorDesc.replace(/\+/g, ' ')) }
        }

        const accessToken = hashParams.get('access_token') || queryParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token') || queryParams.get('refresh_token')
        const code = queryParams.get('code')
        const tokenHash = hashParams.get('token_hash') || queryParams.get('token_hash')

        if (accessToken && refreshToken) {
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })
          if (error) return { ok: false, error: error.message }
          setIsPasswordRecovery(true)
          await loadSupabaseProfile(data?.session?.user || data?.user || null)
          return { ok: true, message: 'Recovery link verified! Enter your new password below.' }
        }

        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) return { ok: false, error: error.message }
          setIsPasswordRecovery(true)
          await loadSupabaseProfile(data?.session?.user || data?.user || null)
          return { ok: true, message: 'Recovery link verified! Enter your new password below.' }
        }

        if (tokenHash) {
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          })
          if (error) return { ok: false, error: error.message }
          setIsPasswordRecovery(true)
          await loadSupabaseProfile(data?.session?.user || data?.user || null)
          return { ok: true, message: 'Recovery link verified! Enter your new password below.' }
        }

        return {
          ok: false,
          error:
            'No recovery token found in that URL. Copy the entire URL from your browser address bar after clicking the reset email link.',
        }
      } catch {
        return { ok: false, error: 'Could not read that URL. Paste the complete link from your browser address bar.' }
      }
    },
    [loadSupabaseProfile]
  )

  const updateUserPassword = useCallback(async (newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' }
    }
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, error: 'Password update requires live Supabase configuration.' }
    }
    const { data: sessionData } = await supabase.auth.getSession()
    if (!sessionData?.session) {
      return {
        ok: false,
        error:
          'Auth session missing! Open your reset email link first, or paste the localhost redirect URL below to activate recovery.',
      }
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { ok: false, error: error.message }
    setIsPasswordRecovery(false)
    return {
      ok: true,
      message: 'Password updated successfully! Redirecting you to sign in...',
    }
  }, [])

  const logout = useCallback(async () => {
    setIsPasswordRecovery(false)
    setHasAuthSession(false)
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
      setSupabaseProfile(null)
      setSupabaseRole(null)
    }
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userRole,
        authLoading,
        hasAuthSession,
        isPasswordRecovery,
        isSupabaseConfigured,
        isAuthenticated: Boolean(currentUser),
        loginCustomer,
        registerCustomer,
        loginWorker,
        registerWorker,
        loginAsDemoCustomer,
        loginAsDemoWorker,
        loginAdminDemo,
        updateCurrentProfile,
        requestPasswordReset,
        resendConfirmationEmail,
        recoverSessionFromUrl,
        updateUserPassword,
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

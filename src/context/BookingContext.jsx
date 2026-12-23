import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { INITIAL_SERVICES } from '../data/services'
import { INITIAL_WORKERS } from '../data/workers'
import { INITIAL_CUSTOMERS, INITIAL_BOOKINGS } from '../data/mockUsers'
import { readStorage, writeStorage, generateDemoId } from '../utils/storage'
import { ALLOWED_WORKER_TRANSITIONS, CANCELLABLE_STATUSES } from '../utils/constants'
import { useNotifications } from './NotificationContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import {
  mapServiceRow,
  mapPublicWorkerRow,
  mapWorkerRow,
  mapCustomerRow,
  mapBookingRow,
  mapSupportInquiryRow,
} from '../lib/supabaseMappers'
import {
  STORAGE_BUCKETS,
  isStorageRef,
  uploadMediaToBucket,
  resolveSignedUrlsBatch,
} from '../lib/supabaseStorage'

const BookingContext = createContext(null)

/**
 * Hydrates a booking row returned by an RPC, resolving private `storage://` media URLs
 * or preserving existing already-signed media URLs in React state.
 */
async function hydrateMappedBooking(data, existing = null) {
  const mapped = mapBookingRow(data)
  const refs = [
    mapped.imageDataUrl,
    mapped.afterWorkPhotoDataUrl,
    mapped.voiceNoteDataUrl,
  ].filter(isStorageRef)

  const signedMap = refs.length > 0 ? await resolveSignedUrlsBatch(refs, 3600) : new Map()
  return {
    ...mapped,
    imageDataUrl:
      signedMap.get(mapped.imageDataUrl) ||
      (isStorageRef(mapped.imageDataUrl) ? existing?.imageDataUrl || '' : mapped.imageDataUrl),
    afterWorkPhotoDataUrl:
      signedMap.get(mapped.afterWorkPhotoDataUrl) ||
      (isStorageRef(mapped.afterWorkPhotoDataUrl)
        ? existing?.afterWorkPhotoDataUrl || ''
        : mapped.afterWorkPhotoDataUrl),
    voiceNoteDataUrl:
      signedMap.get(mapped.voiceNoteDataUrl) ||
      (isStorageRef(mapped.voiceNoteDataUrl)
        ? existing?.voiceNoteDataUrl || ''
        : mapped.voiceNoteDataUrl),
  }
}

export function BookingProvider({ children }) {
  const { addNotification } = useNotifications()

  const [services, setServices] = useState(() => {
    if (isSupabaseConfigured) return INITIAL_SERVICES
    const saved = readStorage('services', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_SERVICES
  })

  const [workers, setWorkers] = useState(() => {
    if (isSupabaseConfigured) return []
    const saved = readStorage('workers', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_WORKERS
  })

  const [customers, setCustomers] = useState(() => {
    if (isSupabaseConfigured) return []
    const saved = readStorage('customers', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_CUSTOMERS
  })

  const [bookings, setBookings] = useState(() => {
    if (isSupabaseConfigured) return []
    const saved = readStorage('bookings', null)
    return Array.isArray(saved) ? saved : INITIAL_BOOKINGS
  })
  const [supportInquiries, setSupportInquiries] = useState(() => {
    const saved = readStorage('support_inquiries', null)
    return Array.isArray(saved) ? saved : []
  })
  const [bookingsError, setBookingsError] = useState('')
  const [refreshingBookings, setRefreshingBookings] = useState(false)
  const activeUserIdRef = useRef(null)
  const supportTableMissingRef = useRef(false)
  const publicRpcMissingRef = useRef(false)
  const openBookingsRpcMissingRef = useRef(false)

  useEffect(() => {
    if (!isSupabaseConfigured) writeStorage('services', services)
  }, [services])

  useEffect(() => {
    if (!isSupabaseConfigured) writeStorage('workers', workers)
  }, [workers])

  useEffect(() => {
    if (!isSupabaseConfigured) writeStorage('customers', customers)
  }, [customers])

  useEffect(() => {
    if (!isSupabaseConfigured) writeStorage('bookings', bookings)
  }, [bookings])

  useEffect(() => {
    writeStorage('support_inquiries', supportInquiries)
  }, [supportInquiries])

  const fetchSupabaseData = useCallback(async (userId) => {
    if (!isSupabaseConfigured || !supabase) return
    activeUserIdRef.current = userId || null

    const [servicesRes, reviewsRes] = await Promise.all([
      supabase.from('services').select('*').order('name'),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }),
    ])

    if (!servicesRes.error && Array.isArray(servicesRes.data) && servicesRes.data.length > 0) {
      setServices(servicesRes.data.map(mapServiceRow))
    }

    const reviewsList = !reviewsRes.error && Array.isArray(reviewsRes.data) ? reviewsRes.data : []

    let baseWorkers = []
    if (!publicRpcMissingRef.current) {
      const publicRpcRes = await supabase.rpc('get_public_workers')
      if (!publicRpcRes.error && Array.isArray(publicRpcRes.data)) {
        baseWorkers = publicRpcRes.data.map((w) => mapPublicWorkerRow(w, reviewsList))
      } else {
        const msg = (publicRpcRes.error?.message || '').toLowerCase()
        if (
          publicRpcRes.error?.code === 'PGRST202' ||
          publicRpcRes.error?.code === '42883' ||
          msg.includes('get_public_workers')
        ) {
          publicRpcMissingRef.current = true
        }
      }
    }

    if (publicRpcMissingRef.current) {
      let legacyWorkersRes = await supabase
        .from('worker_profiles')
        .select('*, profiles(full_name, email, mobile)')
      if (legacyWorkersRes.error) {
        legacyWorkersRes = await supabase.from('worker_profiles').select('*')
      }
      if (!legacyWorkersRes.error && Array.isArray(legacyWorkersRes.data)) {
        baseWorkers = legacyWorkersRes.data.map((w) => mapWorkerRow(w, reviewsList))
      }
    }

    if (!userId) {
      setWorkers(baseWorkers)
      setBookings([])
      setCustomers([])
      setBookingsError('')
      return
    }

    const [authorizedWorkersRes, bookingsRes, openBookingsRes, customersRes, inquiriesRes] =
      await Promise.all([
        supabase.from('worker_profiles').select('*, profiles(full_name, email, mobile)'),
        supabase
          .from('bookings')
          .select('*, reviews(*)')
          .order('created_at', { ascending: false }),
        openBookingsRpcMissingRef.current
          ? Promise.resolve({ data: null, error: null })
          : supabase.rpc('get_worker_open_bookings'),
        supabase.from('profiles').select('*').eq('role', 'customer'),
        supportTableMissingRef.current
          ? Promise.resolve({ data: null, error: null })
          : supabase.from('support_inquiries').select('*').order('created_at', { ascending: false }),
      ])

    if (openBookingsRes?.error) {
      const msg = (openBookingsRes.error.message || '').toLowerCase()
      if (
        openBookingsRes.error.code === 'PGRST202' ||
        openBookingsRes.error.code === '42883' ||
        msg.includes('get_worker_open_bookings')
      ) {
        openBookingsRpcMissingRef.current = true
      }
    }

    const authWorkersList =
      !authorizedWorkersRes.error && Array.isArray(authorizedWorkersRes.data)
        ? authorizedWorkersRes.data.map((w) => mapWorkerRow(w, reviewsList))
        : []

    const directBookings =
      !bookingsRes.error && Array.isArray(bookingsRes.data)
        ? bookingsRes.data.map(mapBookingRow)
        : []
    const openWorkerBookings =
      !openBookingsRes?.error && Array.isArray(openBookingsRes?.data)
        ? openBookingsRes.data.map(mapBookingRow)
        : []

    const seenBookingCodes = new Set()
    const mergedBookings = []
    for (const item of [...directBookings, ...openWorkerBookings]) {
      if (!seenBookingCodes.has(item.bookingId)) {
        seenBookingCodes.add(item.bookingId)
        mergedBookings.push(item)
      }
    }

    const mediaRefsToSign = []
    authWorkersList.forEach((w) => {
      if (isStorageRef(w.idProofDataUrl)) mediaRefsToSign.push(w.idProofDataUrl)
      if (isStorageRef(w.tradeCertDataUrl)) mediaRefsToSign.push(w.tradeCertDataUrl)
    })
    mergedBookings.forEach((b) => {
      if (isStorageRef(b.imageDataUrl)) mediaRefsToSign.push(b.imageDataUrl)
      if (isStorageRef(b.afterWorkPhotoDataUrl)) mediaRefsToSign.push(b.afterWorkPhotoDataUrl)
      if (isStorageRef(b.voiceNoteDataUrl)) mediaRefsToSign.push(b.voiceNoteDataUrl)
    })

    const signedUrlMap = await resolveSignedUrlsBatch(mediaRefsToSign, 3600)
    const resolveUrl = (val) => (val && signedUrlMap.get(val)) || val

    const hydratedAuthWorkers = authWorkersList.map((w) => ({
      ...w,
      idProofDataUrl: resolveUrl(w.idProofDataUrl),
      tradeCertDataUrl: resolveUrl(w.tradeCertDataUrl),
    }))

    const authWorkerById = new Map(hydratedAuthWorkers.map((w) => [w.id, w]))
    const mergedWorkers =
      baseWorkers.length > 0
        ? baseWorkers.map((pub) => {
            const priv = authWorkerById.get(pub.id)
            return priv ? { ...pub, ...priv } : pub
          })
        : hydratedAuthWorkers

    setWorkers(mergedWorkers)

    if (bookingsRes.error && mergedBookings.length === 0) {
      setBookingsError(bookingsRes.error.message || 'Could not load bookings.')
    } else {
      setBookingsError('')
      setBookings(
        mergedBookings.map((b) => ({
          ...b,
          imageDataUrl: resolveUrl(b.imageDataUrl),
          afterWorkPhotoDataUrl: resolveUrl(b.afterWorkPhotoDataUrl),
          voiceNoteDataUrl: resolveUrl(b.voiceNoteDataUrl),
        }))
      )
    }
    if (!customersRes.error && Array.isArray(customersRes.data)) {
      setCustomers(customersRes.data.map(mapCustomerRow))
    }
    if (inquiriesRes?.error) {
      const code = inquiriesRes.error.code || ''
      const msg = (inquiriesRes.error.message || '').toLowerCase()
      if (code === 'PGRST205' || code === '42P01' || msg.includes('support_inquiries')) {
        supportTableMissingRef.current = true
      }
    } else if (Array.isArray(inquiriesRes?.data)) {
      setSupportInquiries(inquiriesRes.data.map(mapSupportInquiryRow))
    }
  }, [])

  const refreshBookings = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return
    setRefreshingBookings(true)
    try {
      let uid = activeUserIdRef.current
      if (!uid) {
        const { data } = await supabase.auth.getSession()
        uid = data?.session?.user?.id || null
      }
      await fetchSupabaseData(uid)
    } finally {
      setRefreshingBookings(false)
    }
  }, [fetchSupabaseData])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let channel = null
    let pollTimer = null
    let mounted = true
    let setupCounter = 0
    let activeChannelUser = undefined

    const clearLiveSync = () => {
      if (pollTimer) {
        window.clearInterval(pollTimer)
        pollTimer = null
      }
      if (channel) {
        supabase.removeChannel(channel)
        channel = null
      }
    }

    const setup = async (userId) => {
      if (!mounted) return
      const normalizedUid = userId || null
      await fetchSupabaseData(normalizedUid)
      if (!mounted) return

      if (activeChannelUser === normalizedUid && channel) {
        return
      }
      activeChannelUser = normalizedUid
      clearLiveSync()

      setupCounter += 1
      channel = supabase
        .channel(`fixlypm-realtime-${normalizedUid || 'guest'}-${setupCounter}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
          fetchSupabaseData(normalizedUid)
        })
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'worker_profiles' },
          () => {
            fetchSupabaseData(normalizedUid)
          }
        )
        .subscribe()

      if (normalizedUid) {
        pollTimer = window.setInterval(() => {
          fetchSupabaseData(normalizedUid)
        }, 45000)
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      setup(data?.session?.user?.id || null)
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setup(session?.user?.id || null)
    })

    const handleFocus = () => {
      if (activeUserIdRef.current) {
        fetchSupabaseData(activeUserIdRef.current)
      }
    }

    const handleVisibility = () => {
      if (!document.hidden && activeUserIdRef.current) {
        fetchSupabaseData(activeUserIdRef.current)
      }
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      mounted = false
      authListener?.subscription?.unsubscribe()
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibility)
      clearLiveSync()
    }
  }, [fetchSupabaseData])

  const registerCustomerProfile = useCallback((profile) => {
    setCustomers((prev) => [profile, ...prev])
  }, [])

  const updateCustomerProfile = useCallback(async (customerId, updates) => {
    setCustomers((prev) =>
      prev.map((cust) => (cust.id === customerId ? { ...cust, ...updates } : cust))
    )
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({
          full_name: updates.name,
          mobile: updates.mobile,
          address: updates.address,
        })
        .eq('id', customerId)
    }
  }, [])

  const registerWorkerProfile = useCallback((profile) => {
    setWorkers((prev) => [profile, ...prev])
  }, [])

  const updateWorkerProfile = useCallback(async (workerId, updates) => {
    const existingWorker = workers.find((w) => w.id === workerId)
    setWorkers((prev) =>
      prev.map((wrk) => (wrk.id === workerId ? { ...wrk, ...updates } : wrk))
    )
    if (isSupabaseConfigured && supabase) {
      const workerPatch = {}
      if (updates.profession !== undefined) workerPatch.profession = updates.profession
      if (updates.experienceYears !== undefined) workerPatch.experience_years = updates.experienceYears
      if (updates.serviceArea !== undefined) workerPatch.service_area = updates.serviceArea
      if (updates.serviceIds !== undefined) {
        workerPatch.service_ids = updates.serviceIds
        if (updates.serviceIds.length > 0) workerPatch.service_id = updates.serviceIds[0]
      }
      if (updates.skills !== undefined) workerPatch.skills = updates.skills
      if (updates.estimatedPrice !== undefined) workerPatch.estimated_price = updates.estimatedPrice
      if (updates.description !== undefined) workerPatch.description = updates.description
      if (updates.liveLocation !== undefined) workerPatch.live_location = updates.liveLocation
      if (updates.avatarBg !== undefined) workerPatch.avatar_bg = updates.avatarBg
      if (updates.idProofName !== undefined) workerPatch.id_proof_name = updates.idProofName
      if (updates.idProofDataUrl !== undefined) {
        workerPatch.id_proof_data_url = await uploadMediaToBucket({
          bucket: STORAGE_BUCKETS.WORKER_DOCS,
          pathPrefix: workerId,
          fileBaseName: `id-proof-${Date.now()}`,
          dataUrl: updates.idProofDataUrl,
        })
      }
      if (updates.tradeCertName !== undefined) workerPatch.trade_cert_name = updates.tradeCertName
      if (updates.tradeCertDataUrl !== undefined) {
        workerPatch.trade_cert_data_url = await uploadMediaToBucket({
          bucket: STORAGE_BUCKETS.WORKER_DOCS,
          pathPrefix: workerId,
          fileBaseName: `trade-cert-${Date.now()}`,
          dataUrl: updates.tradeCertDataUrl,
        })
      }
      if (updates.verificationNotes !== undefined) {
        workerPatch.verification_notes = updates.verificationNotes
      }
      if (updates.whatsappAlertsEnabled !== undefined) {
        workerPatch.whatsapp_alerts_enabled = Boolean(updates.whatsappAlertsEnabled)
      }
      if (updates.verificationStatus !== undefined) {
        workerPatch.verification_status = updates.verificationStatus
      } else if (updates.demoVerified !== undefined) {
        workerPatch.verification_status = updates.demoVerified ? 'verified' : 'pending'
      }

      if (Object.keys(workerPatch).length > 0) {
        const { error } = await supabase
          .from('worker_profiles')
          .update(workerPatch)
          .eq('id', workerId)

        if (
          error &&
          /(id_proof_|trade_cert_|verification_notes|whatsapp_alerts_enabled)/i.test(
            error.message || ''
          )
        ) {
          const fallbackPatch = { ...workerPatch }
          delete fallbackPatch.id_proof_name
          delete fallbackPatch.id_proof_data_url
          delete fallbackPatch.trade_cert_name
          delete fallbackPatch.trade_cert_data_url
          delete fallbackPatch.verification_notes
          delete fallbackPatch.whatsapp_alerts_enabled
          fallbackPatch.live_location = {
            ...(existingWorker?.liveLocation || {}),
            ...(updates.liveLocation || {}),
            idProofName: updates.idProofName ?? existingWorker?.idProofName ?? '',
            idProofDataUrl: updates.idProofDataUrl ?? existingWorker?.idProofDataUrl ?? '',
            tradeCertName: updates.tradeCertName ?? existingWorker?.tradeCertName ?? '',
            tradeCertDataUrl: updates.tradeCertDataUrl ?? existingWorker?.tradeCertDataUrl ?? '',
            verificationNotes:
              updates.verificationNotes ?? existingWorker?.verificationNotes ?? '',
            whatsappAlertsEnabled:
              updates.whatsappAlertsEnabled ?? existingWorker?.whatsappAlertsEnabled ?? true,
          }
          await supabase.from('worker_profiles').update(fallbackPatch).eq('id', workerId)
        }
      }
      if (updates.name !== undefined) {
        await supabase.from('profiles').update({ full_name: updates.name }).eq('id', workerId)
      }
      await fetchSupabaseData(activeUserIdRef.current || workerId)
    }
  }, [workers, fetchSupabaseData])

  const toggleWorkerAvailability = useCallback(
    async (workerId) => {
      const target = workers.find((w) => w.id === workerId)
      const nextOnline = target ? !target.isOnline : true

      setWorkers((prev) =>
        prev.map((wrk) => (wrk.id === workerId ? { ...wrk, isOnline: nextOnline } : wrk))
      )

      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('worker_profiles')
          .update({ is_online: nextOnline })
          .eq('id', workerId)
        await fetchSupabaseData(activeUserIdRef.current || workerId)
      }
    },
    [workers, fetchSupabaseData]
  )

  const createBooking = useCallback(
    async (payload) => {
      const service = services.find((s) => s.id === payload.serviceId)
      const requestedWorker = payload.requestedWorkerId
        ? workers.find((w) => w.id === payload.requestedWorkerId)
        : null

      const serviceCharge = 0
      const platformFee = 0
      const bookingCode = generateDemoId('FXP')
      const completionOtp = String(Math.floor(1000 + Math.random() * 9000))
      const nowIso = new Date().toISOString()

      const initialHistory = [
        {
          status: 'Pending',
          timestamp: nowIso,
          note: requestedWorker
            ? `Booking submitted with preference for ${requestedWorker.name}. Waiting for acceptance.`
            : 'Booking submitted to nearby available professionals.',
        },
      ]

      if (isSupabaseConfigured && supabase) {
        const [storedImageRef, storedVoiceRef] = await Promise.all([
          uploadMediaToBucket({
            bucket: STORAGE_BUCKETS.BOOKING_MEDIA,
            pathPrefix: `${payload.customerId}/${bookingCode}`,
            fileBaseName: 'before-photo',
            dataUrl: payload.imageDataUrl || '',
          }),
          uploadMediaToBucket({
            bucket: STORAGE_BUCKETS.BOOKING_MEDIA,
            pathPrefix: `${payload.customerId}/${bookingCode}`,
            fileBaseName: 'voice-note',
            dataUrl: payload.voiceNoteDataUrl || '',
          }),
        ])

        const bookingRowPayload = {
          booking_code: bookingCode,
          customer_id: payload.customerId,
          customer_name: payload.customerName,
          customer_mobile: payload.customerMobile || '',
          requested_worker_id: requestedWorker ? requestedWorker.id : null,
          service_id: payload.serviceId,
          service_name: service?.name || payload.serviceName || 'Home Service',
          problem_description: payload.problemDescription,
          additional_requirements: payload.additionalRequirements || '',
          image_attachment_name: payload.imageAttachmentName || '',
          image_data_url: storedImageRef || '',
          voice_note_data_url: storedVoiceRef || '',
          callback_requested: Boolean(payload.callbackRequested),
          is_emergency: Boolean(payload.isEmergency),
          address: payload.address,
          scheduled_date: payload.scheduledDate,
          scheduled_time: payload.scheduledTime,
          is_asap: Boolean(payload.isAsap),
          estimated_service_charge: serviceCharge,
          platform_fee: platformFee,
          estimated_price: serviceCharge + platformFee,
          booking_status: 'Pending',
          completion_otp: completionOtp,
          status_history: initialHistory,
        }

        let { data, error } = await supabase
          .from('bookings')
          .insert(bookingRowPayload)
          .select('*, reviews(*)')
          .single()

        if (
          error &&
          /(image_data_url|voice_note_data_url|callback_requested|is_emergency)/i.test(
            error.message || ''
          )
        ) {
          const fallbackPayload = {
            ...bookingRowPayload,
            address: {
              ...(bookingRowPayload.address || {}),
              photoDataUrl: payload.imageDataUrl || '',
              voiceNoteDataUrl: payload.voiceNoteDataUrl || '',
              callbackRequested: Boolean(payload.callbackRequested),
              isEmergency: Boolean(payload.isEmergency),
            },
          }
          delete fallbackPayload.image_data_url
          delete fallbackPayload.voice_note_data_url
          delete fallbackPayload.callback_requested
          delete fallbackPayload.is_emergency
          const retryRes = await supabase
            .from('bookings')
            .insert(fallbackPayload)
            .select('*, reviews(*)')
            .single()
          data = retryRes.data
          error = retryRes.error
        }

        if (error) {
          throw new Error(error.message)
        }
        const mapped = mapBookingRow({
          ...data,
          image_data_url:
            payload.imageDataUrl || data?.image_data_url || data?.address?.photoDataUrl || '',
          voice_note_data_url:
            payload.voiceNoteDataUrl ||
            data?.voice_note_data_url ||
            data?.address?.voiceNoteDataUrl ||
            '',
          callback_requested:
            data?.callback_requested ??
            data?.address?.callbackRequested ??
            Boolean(payload.callbackRequested),
          is_emergency:
            data?.is_emergency ?? data?.address?.isEmergency ?? Boolean(payload.isEmergency),
        })
        setBookings((prev) => [mapped, ...prev.filter((b) => b.bookingId !== mapped.bookingId)])
        return mapped
      }

      const newBooking = {
        bookingId: bookingCode,
        customerId: payload.customerId,
        customerName: payload.customerName,
        customerMobile: payload.customerMobile || '',
        workerId: null,
        requestedWorkerId: requestedWorker ? requestedWorker.id : null,
        serviceId: payload.serviceId,
        serviceName: service?.name || payload.serviceName || 'Home Service',
        problemDescription: payload.problemDescription,
        additionalRequirements: payload.additionalRequirements || '',
        imageAttachmentName: payload.imageAttachmentName || '',
        imageDataUrl: payload.imageDataUrl || '',
        afterWorkPhotoDataUrl: '',
        voiceNoteDataUrl: payload.voiceNoteDataUrl || '',
        callbackRequested: Boolean(payload.callbackRequested),
        isEmergency: Boolean(payload.isEmergency),
        finalQuoteAmount: 0,
        quoteNotes: '',
        quoteStatus: 'none',
        warrantyDays: 0,
        address: payload.address,
        scheduledDate: payload.scheduledDate,
        scheduledTime: payload.scheduledTime,
        isAsap: Boolean(payload.isAsap),
        estimatedServiceCharge: serviceCharge,
        demoPlatformFee: platformFee,
        estimatedPrice: serviceCharge + platformFee,
        bookingStatus: 'Pending',
        completionOtp,
        rejectedByWorkerIds: [],
        statusHistory: initialHistory,
        review: null,
        createdAt: nowIso,
      }

      setBookings((prev) => [newBooking, ...prev])

      addNotification({
        recipientRole: 'customer',
        recipientId: payload.customerId,
        title: 'Booking Request Created',
        message: `Your ${newBooking.serviceName} booking (${bookingCode}) is pending confirmation.`,
        bookingId: bookingCode,
      })

      const targetWorkers = requestedWorker
        ? [requestedWorker]
        : workers.filter(
            (w) =>
              w.isOnline &&
              (w.serviceId === payload.serviceId ||
                (w.serviceIds || []).includes(payload.serviceId))
          )

      targetWorkers.forEach((wrk) => {
        addNotification({
          recipientRole: 'worker',
          recipientId: wrk.id,
          title: `New ${newBooking.serviceName} Request`,
          message: `${bookingCode} in ${payload.address.area || 'your service area'} (${payload.scheduledTime}).`,
          bookingId: bookingCode,
        })
      })

      return newBooking
    },
    [services, workers, addNotification]
  )

  const acceptBooking = useCallback(
    async (bookingId, workerId) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.rpc('accept_booking', {
          p_booking_id: existing.id,
        })
        if (error) {
          return { ok: false, error: error.message }
        }
        const hydrated = await hydrateMappedBooking(data, existing)
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? hydrated : b)))
        return { ok: true, booking: hydrated }
      }

      const worker = workers.find((w) => w.id === workerId)
      if (!worker) return { ok: false, error: 'Worker profile not found.' }
      if (!worker.isOnline) {
        return { ok: false, error: 'Go Online first to accept incoming booking requests.' }
      }

      if (existing.bookingStatus !== 'Pending' || existing.workerId) {
        return {
          ok: false,
          error: 'This booking has already been assigned to a worker or is no longer pending.',
        }
      }

      const nowIso = new Date().toISOString()
      const updated = {
        ...existing,
        workerId,
        bookingStatus: 'Accepted',
        statusHistory: [
          ...existing.statusHistory,
          {
            status: 'Worker Assigned',
            timestamp: nowIso,
            note: `Assigned to ${worker.name} (${worker.profession}).`,
          },
          {
            status: 'Accepted',
            timestamp: nowIso,
            note: `${worker.name} accepted your booking request.`,
          },
        ],
      }

      setBookings((prev) =>
        prev.map((booking) => (booking.bookingId === bookingId ? updated : booking))
      )

      addNotification({
        recipientRole: 'customer',
        recipientId: updated.customerId,
        title: 'Booking Accepted!',
        message: `${worker.name} accepted your ${updated.serviceName} booking (${bookingId}).`,
        bookingId,
      })

      return { ok: true, booking: updated }
    },
    [bookings, workers, addNotification]
  )

  const rejectBooking = useCallback(
    async (bookingId, workerId) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (isSupabaseConfigured && supabase && existing?.id) {
        await supabase.rpc('reject_booking', { p_booking_id: existing.id })
      }
      setBookings((prev) =>
        prev.map((booking) => {
          if (booking.bookingId !== bookingId) return booking
          if (booking.bookingStatus !== 'Pending') return booking
          const alreadyRejected = booking.rejectedByWorkerIds || []
          if (alreadyRejected.includes(workerId)) return booking
          return {
            ...booking,
            requestedWorkerId:
              booking.requestedWorkerId === workerId ? null : booking.requestedWorkerId,
            rejectedByWorkerIds: [...alreadyRejected, workerId],
          }
        })
      )
      return { ok: true }
    },
    [bookings]
  )

  const advanceBookingStatus = useCallback(
    async (bookingId, workerId, targetStatus, otp = '') => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.rpc('advance_booking_status', {
          p_booking_id: existing.id,
          p_next_status: targetStatus,
          p_otp: targetStatus === 'Completed' ? String(otp).trim() : null,
        })
        if (error) {
          return { ok: false, error: error.message }
        }
        const hydrated = await hydrateMappedBooking(data, existing)
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? hydrated : b)))
        return { ok: true, booking: hydrated }
      }

      const worker = workers.find((w) => w.id === workerId)
      if (existing.workerId !== workerId) {
        return { ok: false, error: 'You are not assigned to this booking.' }
      }

      const expectedNext = ALLOWED_WORKER_TRANSITIONS[existing.bookingStatus]
      if (!expectedNext || expectedNext !== targetStatus) {
        return {
          ok: false,
          error: `Invalid transition from "${existing.bookingStatus}" to "${targetStatus}".`,
        }
      }

      if (targetStatus === 'Completed') {
        const expectedOtp = String(existing.completionOtp || '').trim()
        if (!otp || String(otp).trim() !== expectedOtp) {
          return {
            ok: false,
            error:
              'Invalid Completion OTP. Please ask the customer for the 4-digit OTP shown on their booking page.',
          }
        }
      }

      const statusNotes = {
        'Worker On The Way': `${worker?.name || 'Professional'} is travelling to your location.`,
        'Worker Arrived': `${worker?.name || 'Professional'} has arrived at your address.`,
        'Service In Progress': 'Service work is currently in progress.',
        Completed: 'Service completed and verified with Customer OTP.',
      }

      const nowIso = new Date().toISOString()
      const updated = {
        ...existing,
        bookingStatus: targetStatus,
        statusHistory: [
          ...existing.statusHistory,
          {
            status: targetStatus,
            timestamp: nowIso,
            note: statusNotes[targetStatus] || `Status updated to ${targetStatus}.`,
          },
        ],
      }

      setBookings((prev) =>
        prev.map((booking) => (booking.bookingId === bookingId ? updated : booking))
      )

      if (targetStatus === 'Completed') {
        setWorkers((prev) =>
          prev.map((w) =>
            w.id === workerId
              ? { ...w, sampleCompletedJobs: (w.sampleCompletedJobs || 0) + 1 }
              : w
          )
        )
      }

      addNotification({
        recipientRole: 'customer',
        recipientId: updated.customerId,
        title: `Booking ${targetStatus}`,
        message: `Booking ${bookingId} status is now "${targetStatus}".`,
        bookingId,
      })

      return { ok: true, booking: updated }
    },
    [bookings, workers, addNotification]
  )

  const submitInspectionQuote = useCallback(
    async (bookingId, workerId, { amount, notes = '', warrantyDays = 0 }) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) return { ok: false, error: 'Booking not found.' }
      const cleanAmount = Math.max(0, Math.round(Number(amount) || 0))
      const cleanWarranty = Math.max(0, Math.round(Number(warrantyDays) || 0))
      const cleanNotes = String(notes || '').trim()

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.rpc('submit_inspection_quote', {
          p_booking_id: existing.id,
          p_amount: cleanAmount,
          p_notes: cleanNotes,
          p_warranty_days: cleanWarranty,
        })
        if (error) return { ok: false, error: error.message }
        const hydrated = await hydrateMappedBooking(data, existing)
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? hydrated : b)))
        return { ok: true, booking: hydrated }
      }

      if (existing.workerId !== workerId) {
        return { ok: false, error: 'You are not assigned to this booking.' }
      }

      const nowIso = new Date().toISOString()
      const updated = {
        ...existing,
        finalQuoteAmount: cleanAmount,
        quoteNotes: cleanNotes,
        quoteStatus: 'submitted',
        warrantyDays: cleanWarranty,
        estimatedServiceCharge: cleanAmount,
        estimatedPrice: cleanAmount,
        statusHistory: [
          ...existing.statusHistory,
          {
            status: 'Quote Submitted',
            timestamp: nowIso,
            note: `Inspection quote submitted: ₹${cleanAmount} (${cleanWarranty} day warranty).`,
          },
        ],
      }
      setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? updated : b)))
      addNotification({
        recipientRole: 'customer',
        recipientId: updated.customerId,
        title: 'Inspection Quote Ready',
        message: `Your pro quoted ₹${cleanAmount} for ${updated.serviceName} (${bookingId}).`,
        bookingId,
      })
      return { ok: true, booking: updated }
    },
    [bookings, addNotification]
  )

  const respondToQuote = useCallback(
    async (bookingId, customerId, decision) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) return { ok: false, error: 'Booking not found.' }
      const safeDecision = decision === 'approved' ? 'approved' : 'declined'

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.rpc('respond_to_quote', {
          p_booking_id: existing.id,
          p_decision: safeDecision,
        })
        if (error) return { ok: false, error: error.message }
        const hydrated = await hydrateMappedBooking(data, existing)
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? hydrated : b)))
        return { ok: true, booking: hydrated }
      }

      if (existing.customerId !== customerId) {
        return { ok: false, error: 'Only the booking customer can respond.' }
      }
      const nowIso = new Date().toISOString()
      const updated = {
        ...existing,
        quoteStatus: safeDecision,
        statusHistory: [
          ...existing.statusHistory,
          {
            status: safeDecision === 'approved' ? 'Quote Approved' : 'Quote Revision Requested',
            timestamp: nowIso,
            note: `Customer ${safeDecision} the quote of ₹${existing.finalQuoteAmount}.`,
          },
        ],
      }
      setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? updated : b)))
      if (updated.workerId) {
        addNotification({
          recipientRole: 'worker',
          recipientId: updated.workerId,
          title: safeDecision === 'approved' ? 'Quote Approved' : 'Quote Revision Requested',
          message: `Customer ${safeDecision} your ₹${existing.finalQuoteAmount} quote for ${bookingId}.`,
          bookingId,
        })
      }
      return { ok: true, booking: updated }
    },
    [bookings, addNotification]
  )

  const submitAfterWorkPhoto = useCallback(
    async (bookingId, workerId, photoDataUrl) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) return { ok: false, error: 'Booking not found.' }

      if (isSupabaseConfigured && supabase) {
        const storedAfterRef = await uploadMediaToBucket({
          bucket: STORAGE_BUCKETS.BOOKING_MEDIA,
          pathPrefix: `${workerId}/${bookingId}`,
          fileBaseName: 'after-photo',
          dataUrl: photoDataUrl || '',
        })
        const { data, error } = await supabase.rpc('submit_after_work_photo', {
          p_booking_id: existing.id,
          p_photo_data_url: storedAfterRef || '',
        })
        if (error) return { ok: false, error: error.message }
        const hydrated = await hydrateMappedBooking(data, existing)
        const finalBooking = {
          ...hydrated,
          afterWorkPhotoDataUrl: photoDataUrl || hydrated.afterWorkPhotoDataUrl,
        }
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? finalBooking : b)))
        return { ok: true, booking: finalBooking }
      }

      if (existing.workerId !== workerId) {
        return { ok: false, error: 'You are not assigned to this booking.' }
      }
      const updated = { ...existing, afterWorkPhotoDataUrl: photoDataUrl || '' }
      setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? updated : b)))
      return { ok: true, booking: updated }
    },
    [bookings]
  )

  const cancelBooking = useCallback(
    async (bookingId, customerId, reason = 'Cancelled by customer') => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.rpc('cancel_booking', {
          p_booking_id: existing.id,
          p_reason: reason,
        })
        if (error) {
          return { ok: false, error: error.message }
        }
        const hydrated = await hydrateMappedBooking(data, existing)
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? hydrated : b)))
        return { ok: true, booking: hydrated }
      }

      if (existing.customerId !== customerId) {
        return { ok: false, error: 'Unauthorized to cancel this booking.' }
      }
      if (!CANCELLABLE_STATUSES.includes(existing.bookingStatus)) {
        return {
          ok: false,
          error: `Bookings in "${existing.bookingStatus}" state cannot be cancelled.`,
        }
      }

      const nowIso = new Date().toISOString()
      const updated = {
        ...existing,
        bookingStatus: 'Cancelled',
        statusHistory: [
          ...existing.statusHistory,
          {
            status: 'Cancelled',
            timestamp: nowIso,
            note: reason,
          },
        ],
      }

      setBookings((prev) =>
        prev.map((booking) => (booking.bookingId === bookingId ? updated : booking))
      )

      if (updated.workerId) {
        addNotification({
          recipientRole: 'worker',
          recipientId: updated.workerId,
          title: 'Booking Cancelled by Customer',
          message: `Booking ${bookingId} (${updated.serviceName}) was cancelled.`,
          bookingId,
        })
      }

      return { ok: true, booking: updated }
    },
    [bookings, addNotification]
  )

  const submitReview = useCallback(
    async (bookingId, customerId, { rating, comment }) => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
      }
      if (existing.customerId !== customerId) {
        return { ok: false, error: 'Unauthorized to review this booking.' }
      }
      if (existing.bookingStatus !== 'Completed') {
        return { ok: false, error: 'Only completed bookings can be reviewed.' }
      }
      if (existing.review) {
        return { ok: false, error: 'You have already submitted a review for this booking.' }
      }

      if (isSupabaseConfigured && supabase) {
        const customer = customers.find((c) => c.id === customerId)
        const { data, error } = await supabase
          .from('reviews')
          .insert({
            booking_id: existing.id,
            customer_id: customerId,
            customer_name: customer?.name || existing.customerName || 'Customer',
            worker_id: existing.workerId,
            rating: Number(rating),
            comment: comment.trim(),
          })
          .select()
          .single()

        if (error) {
          return { ok: false, error: error.message }
        }
        const reviewObj = {
          rating: Number(data.rating),
          comment: data.comment,
          createdAt: data.created_at,
        }
        const updated = { ...existing, review: reviewObj }
        setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? updated : b)))
        return { ok: true, booking: updated, review: reviewObj }
      }

      const reviewObj = {
        rating: Number(rating),
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      }
      const updated = { ...existing, review: reviewObj }

      setBookings((prev) =>
        prev.map((booking) => (booking.bookingId === bookingId ? updated : booking))
      )

      if (updated.workerId) {
        const customer = customers.find((c) => c.id === customerId)
        setWorkers((prev) =>
          prev.map((wrk) => {
            if (wrk.id !== updated.workerId) return wrk
            const oldCount = wrk.sampleReviewCount || 0
            const oldRating = wrk.sampleRating || 5
            const newCount = oldCount + 1
            const newRating = Number(
              (((oldRating * oldCount) + Number(rating)) / newCount).toFixed(1)
            )
            const newReviewEntry = {
              id: generateDemoId('REV'),
              customerName: customer?.name || 'Verified Customer',
              rating: Number(rating),
              comment: comment.trim(),
              date: new Date().toISOString().split('T')[0],
            }
            return {
              ...wrk,
              sampleRating: newRating,
              sampleReviewCount: newCount,
              sampleReviews: [newReviewEntry, ...(wrk.sampleReviews || [])],
            }
          })
        )
      }

      return { ok: true, booking: updated, review: reviewObj }
    },
    [bookings, customers]
  )

  const addServiceCategory = useCallback(async (serviceData) => {
    const id = serviceData.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const newService = {
      id: id || generateDemoId('SRV').toLowerCase(),
      name: serviceData.name.trim(),
      shortDescription: serviceData.shortDescription.trim(),
      fullDescription: serviceData.shortDescription.trim(),
      demoStartingPrice: Number(serviceData.demoStartingPrice) || 299,
      estimatedDuration: serviceData.estimatedDuration || '45 - 90 mins',
      iconName: serviceData.iconName || 'Wrench',
      popular: Boolean(serviceData.popular),
      commonTasks: ['General inspection', 'Standard service'],
    }

    if (isSupabaseConfigured && supabase) {
      await supabase.from('services').insert({
        id: newService.id,
        name: newService.name,
        short_description: newService.shortDescription,
        full_description: newService.fullDescription,
        demo_starting_price: newService.demoStartingPrice,
        estimated_duration: newService.estimatedDuration,
        icon_name: newService.iconName,
        popular: newService.popular,
        common_tasks: newService.commonTasks,
      })
    }

    setServices((prev) => [...prev, newService])
    return newService
  }, [])

  const submitSupportInquiry = useCallback(async (payload) => {
    const ticketCode = generateDemoId('SUP')
    const nowIso = new Date().toISOString()

    const localEntry = {
      id: ticketCode,
      ticketCode,
      userId: payload.userId || null,
      userRole: payload.userRole || 'guest',
      fullName: String(payload.fullName || '').trim(),
      email: String(payload.email || '').trim().toLowerCase(),
      mobile: String(payload.mobile || '').trim(),
      category: payload.category || 'General Help & Inquiry',
      bookingCode: String(payload.bookingCode || '').trim(),
      subject: String(payload.subject || '').trim(),
      message: String(payload.message || '').trim(),
      status: 'Open',
      adminNotes: '',
      createdAt: nowIso,
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('support_inquiries')
        .insert({
          ticket_code: ticketCode,
          user_id: payload.userId || null,
          user_role: localEntry.userRole,
          full_name: localEntry.fullName,
          email: localEntry.email,
          mobile: localEntry.mobile,
          category: localEntry.category,
          booking_code: localEntry.bookingCode,
          subject: localEntry.subject,
          message: localEntry.message,
          status: 'Open',
        })
        .select('*')
        .single()

      if (!error && data) {
        const mapped = mapSupportInquiryRow(data)
        setSupportInquiries((prev) => [mapped, ...prev.filter((i) => i.ticketCode !== ticketCode)])
        return { ok: true, inquiry: mapped, persistedRemote: true }
      }
    }

    setSupportInquiries((prev) => [localEntry, ...prev])
    return { ok: true, inquiry: localEntry, persistedRemote: false }
  }, [])

  const updateSupportInquiryStatus = useCallback(async (ticketCode, status, adminNotes = '') => {
    setSupportInquiries((prev) =>
      prev.map((item) =>
        item.ticketCode === ticketCode ? { ...item, status, adminNotes } : item
      )
    )
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('support_inquiries')
        .update({ status, admin_notes: adminNotes })
        .eq('ticket_code', ticketCode)
    }
  }, [])

  const resetDemoData = useCallback(() => {
    if (isSupabaseConfigured) return
    setServices(INITIAL_SERVICES)
    setWorkers(INITIAL_WORKERS)
    setCustomers(INITIAL_CUSTOMERS)
    setBookings(INITIAL_BOOKINGS)
  }, [])

  return (
    <BookingContext.Provider
      value={{
        services,
        workers,
        customers,
        bookings,
        supportInquiries,
        bookingsError,
        refreshingBookings,
        refreshBookings,
        registerCustomerProfile,
        updateCustomerProfile,
        registerWorkerProfile,
        updateWorkerProfile,
        toggleWorkerAvailability,
        createBooking,
        acceptBooking,
        rejectBooking,
        advanceBookingStatus,
        submitInspectionQuote,
        respondToQuote,
        submitAfterWorkPhoto,
        cancelBooking,
        submitReview,
        addServiceCategory,
        submitSupportInquiry,
        updateSupportInquiryStatus,
        resetDemoData,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) {
    throw new Error('useBooking must be used within BookingProvider')
  }
  return ctx
}

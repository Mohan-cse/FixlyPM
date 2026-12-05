import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { INITIAL_SERVICES } from '../data/services'
import { INITIAL_WORKERS } from '../data/workers'
import { INITIAL_CUSTOMERS, INITIAL_BOOKINGS } from '../data/mockUsers'
import { readStorage, writeStorage, generateDemoId } from '../utils/storage'
import { ALLOWED_WORKER_TRANSITIONS, CANCELLABLE_STATUSES } from '../utils/constants'
import { useNotifications } from './NotificationContext'

const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  const { addNotification } = useNotifications()

  const [services, setServices] = useState(() => {
    const saved = readStorage('services', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_SERVICES
  })

  const [workers, setWorkers] = useState(() => {
    const saved = readStorage('workers', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_WORKERS
  })

  const [customers, setCustomers] = useState(() => {
    const saved = readStorage('customers', null)
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_CUSTOMERS
  })

  const [bookings, setBookings] = useState(() => {
    const saved = readStorage('bookings', null)
    return Array.isArray(saved) ? saved : INITIAL_BOOKINGS
  })

  useEffect(() => {
    writeStorage('services', services)
  }, [services])

  useEffect(() => {
    writeStorage('workers', workers)
  }, [workers])

  useEffect(() => {
    writeStorage('customers', customers)
  }, [customers])

  useEffect(() => {
    writeStorage('bookings', bookings)
  }, [bookings])

  const registerCustomerProfile = useCallback((profile) => {
    setCustomers((prev) => [profile, ...prev])
  }, [])

  const updateCustomerProfile = useCallback((customerId, updates) => {
    setCustomers((prev) =>
      prev.map((cust) => (cust.id === customerId ? { ...cust, ...updates } : cust))
    )
  }, [])

  const registerWorkerProfile = useCallback((profile) => {
    setWorkers((prev) => [profile, ...prev])
  }, [])

  const updateWorkerProfile = useCallback((workerId, updates) => {
    setWorkers((prev) =>
      prev.map((wrk) => (wrk.id === workerId ? { ...wrk, ...updates } : wrk))
    )
  }, [])

  const toggleWorkerAvailability = useCallback((workerId) => {
    setWorkers((prev) =>
      prev.map((wrk) => (wrk.id === workerId ? { ...wrk, isOnline: !wrk.isOnline } : wrk))
    )
  }, [])

  const createBooking = useCallback(
    (payload) => {
      const service = services.find((s) => s.id === payload.serviceId)
      const requestedWorker = payload.requestedWorkerId
        ? workers.find((w) => w.id === payload.requestedWorkerId)
        : null

      const serviceCharge = requestedWorker?.estimatedPrice || service?.demoStartingPrice || 299
      const platformFee = 49
      const bookingId = generateDemoId('FXP')
      const nowIso = new Date().toISOString()

      const newBooking = {
        bookingId,
        customerId: payload.customerId,
        customerName: payload.customerName,
        workerId: null,
        requestedWorkerId: requestedWorker ? requestedWorker.id : null,
        serviceId: payload.serviceId,
        serviceName: service?.name || payload.serviceName || 'Home Service',
        problemDescription: payload.problemDescription,
        additionalRequirements: payload.additionalRequirements || '',
        imageAttachmentName: payload.imageAttachmentName || '',
        address: payload.address,
        scheduledDate: payload.scheduledDate,
        scheduledTime: payload.scheduledTime,
        isAsap: Boolean(payload.isAsap),
        estimatedServiceCharge: serviceCharge,
        demoPlatformFee: platformFee,
        estimatedPrice: serviceCharge + platformFee,
        bookingStatus: 'Pending',
        rejectedByWorkerIds: [],
        statusHistory: [
          {
            status: 'Pending',
            timestamp: nowIso,
            note: requestedWorker
              ? `Booking submitted with preference for ${requestedWorker.name}. Waiting for acceptance.`
              : 'Booking submitted to nearby available professionals.',
          },
        ],
        review: null,
        createdAt: nowIso,
      }

      setBookings((prev) => [newBooking, ...prev])

      addNotification({
        recipientRole: 'customer',
        recipientId: payload.customerId,
        title: 'Booking Request Created',
        message: `Your ${newBooking.serviceName} booking (${bookingId}) is pending confirmation.`,
        bookingId,
      })

      const targetWorkers = requestedWorker
        ? [requestedWorker]
        : workers.filter((w) => w.serviceId === payload.serviceId && w.isOnline)

      targetWorkers.forEach((wrk) => {
        addNotification({
          recipientRole: 'worker',
          recipientId: wrk.id,
          title: `New ${newBooking.serviceName} Request`,
          message: `${bookingId} in ${payload.address.area || 'your service area'} (${payload.scheduledTime}).`,
          bookingId,
        })
      })

      return newBooking
    },
    [services, workers, addNotification]
  )

  const acceptBooking = useCallback(
    (bookingId, workerId) => {
      const worker = workers.find((w) => w.id === workerId)
      if (!worker) return { ok: false, error: 'Worker profile not found.' }
      if (!worker.isOnline) {
        return { ok: false, error: 'Go Online first to accept incoming booking requests.' }
      }

      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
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

  const rejectBooking = useCallback((bookingId, workerId) => {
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
  }, [])

  const advanceBookingStatus = useCallback(
    (bookingId, workerId, targetStatus) => {
      const worker = workers.find((w) => w.id === workerId)
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
      }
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

      const statusNotes = {
        'Worker On The Way': `${worker?.name || 'Professional'} is travelling to your location.`,
        'Worker Arrived': `${worker?.name || 'Professional'} has arrived at your address.`,
        'Service In Progress': 'Service work is currently in progress.',
        Completed: 'Service marked completed. Thank you for using FixlyPM (Demo)!',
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

  const cancelBooking = useCallback(
    (bookingId, customerId, reason = 'Cancelled by customer') => {
      const existing = bookings.find((b) => b.bookingId === bookingId)
      if (!existing) {
        return { ok: false, error: 'Booking not found.' }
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
    (bookingId, customerId, { rating, comment }) => {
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
              customerName: `${customer?.name || 'Customer'} (Demo)`,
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

  const addServiceCategory = useCallback((serviceData) => {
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
    setServices((prev) => [...prev, newService])
    return newService
  }, [])

  const resetDemoData = useCallback(() => {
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
        registerCustomerProfile,
        updateCustomerProfile,
        registerWorkerProfile,
        updateWorkerProfile,
        toggleWorkerAvailability,
        createBooking,
        acceptBooking,
        rejectBooking,
        advanceBookingStatus,
        cancelBooking,
        submitReview,
        addServiceCategory,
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

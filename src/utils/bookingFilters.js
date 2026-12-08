/**
 * Returns the normalized list of service IDs a worker is registered for.
 */
export function getWorkerServiceIds(worker) {
  if (!worker) return []
  if (Array.isArray(worker.serviceIds) && worker.serviceIds.length > 0) {
    return worker.serviceIds
  }
  return worker.serviceId ? [worker.serviceId] : []
}

function isOpenForWorker(booking, workerId) {
  if (!booking || !workerId) return false
  if (booking.bookingStatus !== 'Pending' || booking.workerId) return false
  if ((booking.rejectedByWorkerIds || []).includes(workerId)) return false
  if (booking.requestedWorkerId && booking.requestedWorkerId !== workerId) return false
  return true
}

function sortEmergencyFirst(list) {
  return [...list].sort((a, b) => Number(Boolean(b.isEmergency)) - Number(Boolean(a.isEmergency)))
}

/**
 * Filters pending unassigned bookings matching the worker's direct requests or services,
 * placing emergency/urgent bookings at the top.
 */
export function getWorkerPendingRequests(bookings, worker) {
  if (!Array.isArray(bookings) || !worker?.id) return []
  const serviceIds = getWorkerServiceIds(worker)

  const filtered = bookings.filter((b) => {
    if (!isOpenForWorker(b, worker.id)) return false
    if (b.requestedWorkerId === worker.id) return true
    return serviceIds.includes(b.serviceId)
  })
  return sortEmergencyFirst(filtered)
}

/**
 * Filters pending unassigned bookings in other service categories so workers can see
 * open customer bookings even if they have not enabled those categories yet.
 */
export function getOtherOpenPendingRequests(bookings, worker) {
  if (!Array.isArray(bookings) || !worker?.id) return []
  const serviceIds = getWorkerServiceIds(worker)

  const filtered = bookings.filter((b) => {
    if (!isOpenForWorker(b, worker.id)) return false
    if (b.requestedWorkerId === worker.id) return false
    return !serviceIds.includes(b.serviceId)
  })
  return sortEmergencyFirst(filtered)
}

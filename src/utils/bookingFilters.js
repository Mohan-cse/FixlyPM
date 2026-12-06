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

/**
 * Filters pending unassigned bookings that are eligible for the given worker,
 * either via direct customer request or matching service category.
 */
export function getWorkerPendingRequests(bookings, worker) {
  if (!Array.isArray(bookings) || !worker?.id) return []
  const serviceIds = getWorkerServiceIds(worker)

  return bookings.filter((b) => {
    if (b.bookingStatus !== 'Pending' || b.workerId) return false
    if ((b.rejectedByWorkerIds || []).includes(worker.id)) return false
    if (b.requestedWorkerId) {
      return b.requestedWorkerId === worker.id
    }
    return serviceIds.includes(b.serviceId)
  })
}

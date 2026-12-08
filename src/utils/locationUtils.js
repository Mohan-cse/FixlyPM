/**
 * Computes great-circle distance in kilometers between two { lat, lng } points.
 */
export function haversineDistanceKm(pointA, pointB) {
  if (
    !pointA ||
    !pointB ||
    typeof pointA.lat !== 'number' ||
    typeof pointA.lng !== 'number' ||
    typeof pointB.lat !== 'number' ||
    typeof pointB.lng !== 'number'
  ) {
    return null
  }

  const toRad = (deg) => (deg * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRad(pointB.lat - pointA.lat)
  const dLng = toRad(pointB.lng - pointA.lng)
  const sinLat = Math.sin(dLat / 2)
  const sinLng = Math.sin(dLng / 2)
  const a =
    sinLat * sinLat +
    Math.cos(toRad(pointA.lat)) * Math.cos(toRad(pointB.lat)) * sinLng * sinLng

  const distance = earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Number(distance.toFixed(1))
}

/**
 * Evaluates hyper-local proximity between a worker and customer area/GPS coordinates.
 */
export function getWorkerLocalityScore(worker, areaText = '', customerCoords = null) {
  const distanceKm = haversineDistanceKm(customerCoords, worker?.liveLocation)
  const normalizedArea = String(areaText || '')
    .toLowerCase()
    .split(/[,\s-]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 3)

  const workerPlace = `${worker?.serviceArea || ''} ${worker?.city || ''}`.toLowerCase()
  const isSameLocality =
    normalizedArea.length > 0 && normalizedArea.some((token) => workerPlace.includes(token))

  let label = ''
  if (distanceKm !== null) {
    label = distanceKm < 1 ? 'Under 1 km away' : `${distanceKm} km away`
  } else if (isSameLocality) {
    label = 'Same Neighborhood'
  }

  const rankScore =
    (isSameLocality ? 1000 : 0) +
    (distanceKm !== null ? Math.max(0, 500 - distanceKm * 10) : 0) +
    (worker?.demoVerified || worker?.verificationStatus === 'verified' ? 100 : 0) +
    (worker?.isOnline ? 50 : 0)

  return { isSameLocality, distanceKm, label, rankScore }
}

/**
 * Normalizes a 10-digit Indian mobile number into WhatsApp digits.
 */
export function normalizeWhatsAppDigits(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '')
  if (digits.length === 10) return `91${digits}`
  return digits
}

export function buildWhatsAppAlertUrl(mobile, message) {
  const digits = normalizeWhatsAppDigits(mobile)
  if (!digits) return ''
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function buildSmsAlertUrl(mobile, message) {
  const digits = String(mobile || '').replace(/\D/g, '')
  if (!digits) return ''
  return `sms:${digits}?body=${encodeURIComponent(message)}`
}

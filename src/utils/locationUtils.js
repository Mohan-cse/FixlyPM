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

export function buildOpenStreetMapUrl(coords, zoom = 16) {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number') return ''
  return `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=${zoom}/${coords.lat}/${coords.lng}`
}

export function buildGoogleMapsDirectionsUrl(origin, destination) {
  if (!destination || typeof destination.lat !== 'number' || typeof destination.lng !== 'number') {
    return ''
  }
  const dest = `${destination.lat},${destination.lng}`
  if (origin && typeof origin.lat === 'number' && typeof origin.lng === 'number') {
    return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest}&travelmode=driving`
  }
  return `https://www.google.com/maps/search/?api=1&query=${dest}`
}

export function formatRelativeTime(isoString) {
  if (!isoString) return ''
  const ms = Date.now() - new Date(isoString).getTime()
  if (!Number.isFinite(ms) || ms < 0) return 'just now'
  const sec = Math.floor(ms / 1000)
  if (sec < 30) return 'just now'
  if (sec < 60) return `${sec}s ago`
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  return `${Math.floor(hr / 24)}d ago`
}

const geocodeCache = new Map()

/**
 * Resolves a typed street/area/city/PIN address to neighborhood { lat, lng } coordinates
 * using Nominatim so bookings without hardware GPS still get accurate local coordinates.
 */
export async function geocodeServiceAddress(address) {
  if (!address || typeof address !== 'object') return null
  const queryParts = [address.area, address.city, address.pinCode, 'India']
    .map((v) => String(v || '').trim())
    .filter(Boolean)
  if (queryParts.length <= 1) return null

  const query = queryParts.join(', ')
  if (geocodeCache.has(query)) {
    return geocodeCache.get(query)
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 4500)
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&countrycodes=in&limit=1`,
      { signal: controller.signal }
    )
    if (!res.ok) return null
    const data = await res.json()
    const first = Array.isArray(data) ? data[0] : null
    if (!first?.lat || !first?.lon) return null
    const coords = {
      lat: Number(Number(first.lat).toFixed(6)),
      lng: Number(Number(first.lon).toFixed(6)),
      accuracy: 500,
      source: 'geocoded',
      approximate: false,
      updatedAt: new Date().toISOString(),
    }
    geocodeCache.set(query, coords)
    return coords
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

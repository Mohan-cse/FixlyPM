import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { readStorage, writeStorage } from '../utils/storage'
import { TRANSLATIONS } from '../i18n/translations'

const PreferencesContext = createContext(null)

async function fetchJsonWithTimeout(url, timeoutMs = 7000) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } finally {
    window.clearTimeout(timer)
  }
}

function getBrowserPosition(options) {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ ok: true, pos }),
      (err) => resolve({ ok: false, err }),
      options
    )
  })
}

async function fetchApproximateIpLocation() {
  const providers = [
    async () => {
      const data = await fetchJsonWithTimeout('https://ipwho.is/', 6000)
      if (!data?.success || typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
        return null
      }
      return {
        coords: {
          lat: Number(data.latitude.toFixed(6)),
          lng: Number(data.longitude.toFixed(6)),
          accuracy: 3000,
          updatedAt: new Date().toISOString(),
          approximate: true,
        },
        ipAddress: {
          city: data.city || data.region || '',
          area: '',
          pinCode: (data.postal || '').replace(/\D/g, '').slice(0, 6),
        },
      }
    },
    async () => {
      const data = await fetchJsonWithTimeout('https://ipapi.co/json/', 6000)
      if (typeof data?.latitude !== 'number' || typeof data?.longitude !== 'number') {
        return null
      }
      return {
        coords: {
          lat: Number(data.latitude.toFixed(6)),
          lng: Number(data.longitude.toFixed(6)),
          accuracy: 3000,
          updatedAt: new Date().toISOString(),
          approximate: true,
        },
        ipAddress: {
          city: data.city || data.region || '',
          area: '',
          pinCode: (data.postal || '').replace(/\D/g, '').slice(0, 6),
        },
      }
    },
  ]

  for (const lookup of providers) {
    try {
      const result = await lookup()
      if (result) return result
    } catch {
      // Try next fallback provider
    }
  }
  return null
}

async function reverseGeocodeCoords(lat, lng, fallbackAddress = {}) {
  const cleanCity = (raw) =>
    String(raw || '')
      .replace(/\s+District$/i, '')
      .trim()

  const address = {
    building: '',
    street: '',
    area: fallbackAddress.area || '',
    city: cleanCity(fallbackAddress.city || ''),
    pinCode: fallbackAddress.pinCode || '',
    displayName: '',
    formattedLocation: '',
  }

  try {
    const data = await fetchJsonWithTimeout(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`,
      7000
    )
    const addr = data?.address || {}
    address.building =
      addr.house_number ||
      addr.building ||
      addr.premise ||
      addr.amenity ||
      addr.shop ||
      addr.office ||
      addr.tourism ||
      ''
    address.street =
      addr.road ||
      addr.residential ||
      addr.pedestrian ||
      addr.street ||
      addr.footway ||
      addr.path ||
      addr.hamlet ||
      addr.village ||
      addr.suburb ||
      addr.neighbourhood ||
      ''
    address.area =
      addr.suburb ||
      addr.neighbourhood ||
      addr.quarter ||
      addr.hamlet ||
      addr.village ||
      addr.town ||
      addr.city_district ||
      addr.locality ||
      address.area
    address.city =
      cleanCity(
        addr.city ||
          addr.town ||
          addr.municipality ||
          addr.state_district ||
          addr.county ||
          addr.state
      ) || address.city
    address.pinCode = (addr.postcode || '').replace(/\D/g, '').slice(0, 6) || address.pinCode
    address.displayName = data?.display_name || ''
  } catch {
    // Fall back to BigDataCloud client reverse geocoder
  }

  if (!address.area || !address.city || !address.pinCode) {
    try {
      const data = await fetchJsonWithTimeout(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
        6000
      )
      address.area = address.area || data?.locality || ''
      address.city =
        address.city || cleanCity(data?.city || data?.principalSubdivision || '')
      address.pinCode =
        address.pinCode || (data?.postcode || '').replace(/\D/g, '').slice(0, 6)
    } catch {
      // Keep partial address / fallback fields
    }
  }

  // Secondary PIN lookup by detected area & city when reverse pin omitted postcode
  if (!address.pinCode && (address.area || address.street || address.city)) {
    try {
      const queryText = [address.area || address.street, address.city]
        .filter(Boolean)
        .join(', ')
      const results = await fetchJsonWithTimeout(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(queryText)}&addressdetails=1&limit=1`,
        5000
      )
      const firstAddr = Array.isArray(results) ? results[0]?.address : null
      if (firstAddr?.postcode) {
        address.pinCode = String(firstAddr.postcode).replace(/\D/g, '').slice(0, 6)
      }
    } catch {
      // Optional postcode enrichment
    }
  }

  if (!address.street) {
    address.street = address.area || address.city || ''
  }
  if (!address.area && address.city) {
    address.area = address.city
  }
  if (!address.building) {
    const firstPart = (address.displayName || '').split(',')[0]?.trim() || ''
    if (
      firstPart &&
      firstPart.toLowerCase() !== address.street.toLowerCase() &&
      firstPart.toLowerCase() !== address.area.toLowerCase()
    ) {
      address.building = firstPart
    } else if (address.street || address.area || address.city) {
      address.building = `Near ${address.street || address.area || address.city}`
    }
  }

  address.formattedLocation = [address.area || address.street, address.city, address.pinCode]
    .filter((part, idx, arr) => part && arr.indexOf(part) === idx)
    .join(', ')

  return address
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => readStorage('theme', 'light'))
  const [language, setLanguage] = useState(() => readStorage('language', 'en'))
  const [liveLocationEnabled, setLiveLocationEnabled] = useState(() =>
    Boolean(readStorage('live_location_enabled', false))
  )
  const [liveCoords, setLiveCoords] = useState(() => readStorage('live_coords', null))
  const [favoriteWorkerIds, setFavoriteWorkerIds] = useState(() =>
    readStorage('favorite_workers', [])
  )
  const [locationError, setLocationError] = useState('')
  const [locating, setLocating] = useState(false)
  const watchIdRef = useRef(null)
  const liveCoordsRef = useRef(liveCoords)

  useEffect(() => {
    liveCoordsRef.current = liveCoords
  }, [liveCoords])

  useEffect(() => {
    writeStorage('theme', theme)
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  useEffect(() => {
    writeStorage('language', language)
    document.documentElement.lang = language === 'ta' ? 'ta' : 'en'
  }, [language])

  useEffect(() => {
    writeStorage('live_location_enabled', liveLocationEnabled)
  }, [liveLocationEnabled])

  useEffect(() => {
    writeStorage('live_coords', liveCoords)
  }, [liveCoords])

  useEffect(() => {
    writeStorage('favorite_workers', favoriteWorkerIds)
  }, [favoriteWorkerIds])

  const requestCurrentLocation = useCallback(async ({ allowIpFallback = true } = {}) => {
    if (!navigator.geolocation) {
      if (allowIpFallback) {
        const ipFallback = await fetchApproximateIpLocation()
        if (ipFallback) {
          if (!liveCoordsRef.current || liveCoordsRef.current.approximate) {
            setLiveCoords(ipFallback.coords)
          }
          setLocationError('')
          return { ok: true, ...ipFallback, approximate: true }
        }
      }
      const msg = 'Geolocation is not supported by this browser.'
      setLocationError(msg)
      return { ok: false, error: msg }
    }

    setLocating(true)
    setLocationError('')

    const buildCoords = (pos, source) => ({
      lat: Number(pos.coords.latitude.toFixed(6)),
      lng: Number(pos.coords.longitude.toFixed(6)),
      accuracy: Math.round(pos.coords.accuracy || 0),
      source,
      approximate: false,
      updatedAt: new Date().toISOString(),
    })

    // 1. Try high-accuracy device GPS first (allow up to 12s for indoor satellite/OS lock)
    let attempt = await getBrowserPosition({
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 30000,
    })
    let detectedSource = 'gps'

    // 2. If GPS timed out or is unavailable indoors/desktop, retry with OS Wi-Fi/cell location
    if (!attempt.ok && attempt.err?.code !== 1) {
      detectedSource = 'network'
      attempt = await getBrowserPosition({
        enableHighAccuracy: false,
        timeout: 12000,
        maximumAge: 120000,
      })
    }

    if (attempt.ok && attempt.pos) {
      const coords = buildCoords(attempt.pos, detectedSource)
      setLiveCoords(coords)
      setLocating(false)
      return { ok: true, coords, approximate: false }
    }

    const err = attempt.err
    if (err?.code === 1) {
      const msg =
        'Location permission denied. Please allow location access in your browser/device settings and retry.'
      setLocationError(msg)
      setLocating(false)
      return { ok: false, error: msg }
    }

    // 3. Fallback to previous non-approximate GPS fix if available
    if (liveCoordsRef.current?.lat && liveCoordsRef.current?.lng && !liveCoordsRef.current.approximate) {
      setLocating(false)
      return {
        ok: true,
        coords: liveCoordsRef.current,
        approximate: false,
      }
    }

    // 4. Only use IP city fallback when explicitly allowed (never for live worker ETA sharing)
    if (allowIpFallback) {
      const ipFallback = await fetchApproximateIpLocation()
      if (ipFallback) {
        setLiveCoords(ipFallback.coords)
        setLocating(false)
        return { ok: true, ...ipFallback, approximate: true }
      }
    }

    const msg = allowIpFallback
      ? 'Location signal timed out on this device. Please turn on device Location Services or enter your address manually.'
      : 'Could not lock real device GPS. Please turn on GPS / Location Services on your phone so the customer sees your accurate location (approximate IP location was blocked).'
    setLocationError(msg)
    setLocating(false)
    return { ok: false, error: msg }
  }, [])

  const requestAddressFromGps = useCallback(async () => {
    const posRes = await requestCurrentLocation()
    if (!posRes.ok || !posRes.coords) return posRes

    const { lat, lng } = posRes.coords
    const parsed = await reverseGeocodeCoords(lat, lng, posRes.ipAddress || {})
    return {
      ok: true,
      address: { ...parsed, coords: posRes.coords },
      coords: posRes.coords,
      approximate: Boolean(posRes.approximate),
    }
  }, [requestCurrentLocation])

  useEffect(() => {
    if (!liveLocationEnabled || !navigator.geolocation) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current)
        watchIdRef.current = null
      }
      return
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setLiveCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
          accuracy: Math.round(pos.coords.accuracy || 0),
          source: 'gps',
          approximate: false,
          updatedAt: new Date().toISOString(),
        })
        setLocationError('')
      },
      (err) => {
        if (err?.code === 1) {
          setLocationError('Location permission denied in browser settings.')
        }
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 25000 }
    )

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current)
        watchIdRef.current = null
      }
    }
  }, [liveLocationEnabled])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'ta' : 'en'))
  }, [])

  const toggleLiveLocation = useCallback(async () => {
    if (liveLocationEnabled) {
      setLiveLocationEnabled(false)
      return { ok: true, enabled: false }
    }
    const res = await requestCurrentLocation()
    if (res.ok) {
      setLiveLocationEnabled(true)
      return { ok: true, enabled: true, coords: res.coords }
    }
    return { ok: false, error: res.error }
  }, [liveLocationEnabled, requestCurrentLocation])

  const toggleFavoriteWorker = useCallback((workerId) => {
    if (!workerId) return
    setFavoriteWorkerIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    )
  }, [])

  const t = useCallback(
    (key) => {
      return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key
    },
    [language]
  )

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        liveLocationEnabled,
        setLiveLocationEnabled,
        toggleLiveLocation,
        liveCoords,
        favoriteWorkerIds,
        toggleFavoriteWorker,
        locationError,
        locating,
        requestCurrentLocation,
        requestAddressFromGps,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider')
  }
  return ctx
}

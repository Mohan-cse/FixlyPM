import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import { readStorage, writeStorage } from '../utils/storage'
import { TRANSLATIONS } from '../i18n/translations'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => readStorage('theme', 'light'))
  const [language, setLanguage] = useState(() => readStorage('language', 'en'))
  const [liveLocationEnabled, setLiveLocationEnabled] = useState(() =>
    Boolean(readStorage('live_location_enabled', false))
  )
  const [liveCoords, setLiveCoords] = useState(() => readStorage('live_coords', null))
  const [locationError, setLocationError] = useState('')
  const [locating, setLocating] = useState(false)
  const watchIdRef = useRef(null)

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

  const requestCurrentLocation = useCallback(() => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const msg = 'Geolocation is not supported by this browser.'
        setLocationError(msg)
        resolve({ ok: false, error: msg })
        return
      }
      setLocating(true)
      setLocationError('')
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy || 0),
            updatedAt: new Date().toISOString(),
          }
          setLiveCoords(coords)
          setLocating(false)
          resolve({ ok: true, coords })
        },
        (err) => {
          const msg = err.message || 'Location permission denied.'
          setLocationError(msg)
          setLocating(false)
          resolve({ ok: false, error: msg })
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    })
  }, [])

  const requestAddressFromGps = useCallback(async () => {
    const posRes = await requestCurrentLocation()
    if (!posRes.ok || !posRes.coords) return posRes

    const { lat, lng } = posRes.coords
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`
      )
      if (!response.ok) throw new Error('Reverse geocode unavailable')
      const data = await response.json()
      const addr = data?.address || {}
      const parsed = {
        building: addr.house_number || addr.building || addr.amenity || '',
        street: addr.road || addr.residential || addr.pedestrian || '',
        area:
          addr.suburb ||
          addr.neighbourhood ||
          addr.quarter ||
          addr.village ||
          addr.town ||
          addr.city_district ||
          '',
        city: addr.city || addr.town || addr.state_district || addr.county || '',
        pinCode: (addr.postcode || '').replace(/\D/g, '').slice(0, 6),
        displayName: data?.display_name || '',
        coords: posRes.coords,
      }
      return { ok: true, address: parsed, coords: posRes.coords }
    } catch {
      return {
        ok: true,
        address: {
          building: '',
          street: '',
          area: '',
          city: '',
          pinCode: '',
          displayName: '',
          coords: posRes.coords,
        },
        coords: posRes.coords,
      }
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
          updatedAt: new Date().toISOString(),
        })
        setLocationError('')
      },
      (err) => {
        setLocationError(err.message || 'Could not watch live location.')
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 }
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

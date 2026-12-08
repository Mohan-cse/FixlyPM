import { useState } from 'react'
import { Sun, Moon, Languages, MapPin, Navigation, AlertCircle, CheckCircle2, BellRing } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext'
import {
  getPushPermissionState,
  playBookingAlertChime,
  requestBrowserPushPermission,
  sendBrowserPushNotification,
} from '../../utils/alertUtils'

export function SettingsPanel({ extraSection = null }) {
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    liveLocationEnabled,
    toggleLiveLocation,
    liveCoords,
    locationError,
    locating,
    requestCurrentLocation,
    t,
  } = usePreferences()
  const [pushStatus, setPushStatus] = useState(() => getPushPermissionState())

  const handleEnablePush = async () => {
    const next = await requestBrowserPushPermission()
    setPushStatus(next)
    if (next === 'granted') {
      playBookingAlertChime()
      sendBrowserPushNotification({
        title: 'FixlyPM Mobile Alerts Active',
        body: 'Instant browser & sound notifications are ready.',
        tag: 'fixlypm-settings-test',
      })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
          {t('settingsTitle')}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('settingsSubtitle')}</p>
      </div>

      {/* 1. Appearance / Dark Theme */}
      <div className="card-base p-6">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          {t('appearanceTitle')}
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('appearanceDesc')}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition-all ${
              theme === 'light'
                ? 'border-electric-600 bg-electric-50 text-electric-700 ring-2 ring-electric-500/20'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300'
            }`}
          >
            <Sun className="h-4 w-4 text-amber-500" />
            {t('lightMode')}
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition-all ${
              theme === 'dark'
                ? 'border-electric-500 bg-electric-600 text-white ring-2 ring-electric-500/30'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300'
            }`}
          >
            <Moon className="h-4 w-4" />
            {t('darkMode')}
          </button>
        </div>
      </div>

      {/* 2. Language: Tamil & English */}
      <div className="card-base p-6">
        <div className="flex items-center gap-2">
          <Languages className="h-5 w-5 text-electric-600" />
          <h2 className="text-base font-bold text-navy-900 dark:text-white">
            {t('languageTitle')}
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('languageDesc')}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:max-w-md">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`rounded-xl border p-3 text-sm font-bold transition-all ${
              language === 'en'
                ? 'border-electric-600 bg-electric-50 text-electric-700 ring-2 ring-electric-500/20 dark:bg-electric-600 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300'
            }`}
          >
            English (EN)
          </button>
          <button
            type="button"
            onClick={() => setLanguage('ta')}
            className={`rounded-xl border p-3 text-sm font-bold transition-all ${
              language === 'ta'
                ? 'border-electric-600 bg-electric-50 text-electric-700 ring-2 ring-electric-500/20 dark:bg-electric-600 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-surface-muted dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300'
            }`}
          >
            தமிழ் (Tamil)
          </button>
        </div>
      </div>

      {/* 3. Live Location Tracking */}
      <div className="card-base p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-electric-600" />
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                {t('liveLocationTitle')}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t('liveLocationDesc')}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              liveLocationEnabled
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {liveLocationEnabled ? t('locationActive') : t('locationInactive')}
          </span>
        </div>

        {locationError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {locationError}
          </div>
        )}

        {liveCoords && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                <strong>GPS Coordinates:</strong> {liveCoords.lat}, {liveCoords.lng} (±
                {liveCoords.accuracy}m)
              </span>
            </div>
            <a
              href={`https://www.openstreetmap.org/?mlat=${liveCoords.lat}&mlon=${liveCoords.lng}#map=16/${liveCoords.lat}/${liveCoords.lng}`}
              target="_blank"
              rel="noreferrer"
              className="font-bold text-electric-700 underline dark:text-electric-300"
            >
              View on Map ↗
            </a>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={toggleLiveLocation}
            disabled={locating}
            className={liveLocationEnabled ? 'btn-secondary text-xs' : 'btn-primary text-xs'}
          >
            <Navigation className="h-4 w-4" />
            {locating
              ? 'Requesting GPS...'
              : liveLocationEnabled
                ? t('disableLiveLocation')
                : t('enableLiveLocation')}
          </button>

          <button
            type="button"
            onClick={requestCurrentLocation}
            disabled={locating}
            className="btn-secondary text-xs"
          >
            <MapPin className="h-4 w-4" />
            {t('detectLocation')}
          </button>
        </div>
      </div>

      {/* Instant Push & Sound Alerts */}
      <div className="card-base flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-electric-600" />
            <h2 className="text-base font-bold text-navy-900 dark:text-white">
              Instant Mobile &amp; Sound Alerts
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Receive sound chimes and device notifications as soon as a new booking update arrives.
          </p>
        </div>
        <button
          type="button"
          onClick={handleEnablePush}
          className={pushStatus === 'granted' ? 'btn-secondary text-xs' : 'btn-primary text-xs'}
        >
          <BellRing className="h-4 w-4" />
          {pushStatus === 'granted'
            ? 'Alerts Enabled (Test Sound)'
            : pushStatus === 'denied'
              ? 'Blocked in Browser Settings'
              : 'Enable Mobile Alerts'}
        </button>
      </div>

      {extraSection}
    </div>
  )
}

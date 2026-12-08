/**
 * Plays a gentle two-tone chime using Web Audio API when a new job alert arrives.
 */
export function playBookingAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const notes = [659.25, 880]
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.14)
      gain.gain.setValueAtTime(0.001, now + idx * 0.14)
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.22)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.14)
      osc.stop(now + idx * 0.14 + 0.24)
    })
  } catch {
    // Ignore audio context restrictions before user interaction
  }
}

export function isPushNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function getPushPermissionState() {
  if (!isPushNotificationSupported()) return 'unsupported'
  return Notification.permission
}

export async function requestBrowserPushPermission() {
  if (!isPushNotificationSupported()) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission || 'denied'
  }
}

export function sendBrowserPushNotification({ title, body, tag }) {
  if (!isPushNotificationSupported() || Notification.permission !== 'granted') return null
  try {
    const notification = new Notification(title, {
      body,
      tag: tag || 'fixlypm-job-alert',
      renotify: true,
    })
    notification.onclick = () => {
      window.focus()
      notification.close()
    }
    return notification
  } catch {
    return null
  }
}

const STORAGE_PREFIX = 'fixlypm_demo_v1_'

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch (err) {
    console.warn(`[FixlyPM] Failed to read storage key "${key}":`, err)
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value))
    return true
  } catch (err) {
    console.warn(`[FixlyPM] Failed to write storage key "${key}":`, err)
    return false
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`)
  } catch (err) {
    console.warn(`[FixlyPM] Failed to remove storage key "${key}":`, err)
  }
}

export function generateDemoId(prefix = 'FXP') {
  const randomPart = Math.floor(100000 + Math.random() * 900000)
  return `${prefix}-${randomPart}`
}

import { supabase, isSupabaseConfigured } from './supabase'

export const STORAGE_BUCKETS = {
  WORKER_DOCS: 'worker-docs',
  BOOKING_MEDIA: 'booking-media',
}

export const STORAGE_REF_PREFIX = 'storage://'

// Cache signed URLs in memory so frequent refreshes avoid re-signing valid objects
const signedUrlCache = new Map()

export function isStorageRef(value) {
  return typeof value === 'string' && value.startsWith(STORAGE_REF_PREFIX)
}

export function parseStorageRef(ref) {
  if (!isStorageRef(ref)) return null
  const withoutPrefix = ref.slice(STORAGE_REF_PREFIX.length)
  const slashIdx = withoutPrefix.indexOf('/')
  if (slashIdx <= 0) return null
  return {
    bucket: withoutPrefix.slice(0, slashIdx),
    path: withoutPrefix.slice(slashIdx + 1),
  }
}

export function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return null
  const commaIdx = dataUrl.indexOf(',')
  if (commaIdx === -1) return null
  const meta = dataUrl.slice(5, commaIdx)
  const base64 = dataUrl.slice(commaIdx + 1)
  const mimeType = (meta.split(';')[0] || 'application/octet-stream').trim().toLowerCase()

  const extMap = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'audio/webm': 'webm',
    'audio/mp4': 'm4a',
    'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3',
  }
  const ext = extMap[mimeType] || mimeType.split('/')[1]?.replace(/[^a-z0-9]/g, '') || 'bin'

  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return {
    blob: new Blob([bytes], { type: mimeType }),
    mimeType,
    ext,
  }
}

/**
 * Uploads a compressed data URL into a private Supabase Storage bucket and returns
 * a compact `storage://<bucket>/<path>` reference. Falls back to the original dataUrl
 * if Storage is not configured or the bucket has not been created yet.
 */
export async function uploadMediaToBucket({ bucket, pathPrefix, fileBaseName, dataUrl }) {
  if (!dataUrl) return ''
  if (!dataUrl.startsWith('data:') || !isSupabaseConfigured || !supabase) {
    return dataUrl
  }

  const parsed = dataUrlToBlob(dataUrl)
  if (!parsed) return dataUrl

  const cleanPrefix = String(pathPrefix || '').replace(/^\/+|\/+$/g, '')
  const cleanName = String(fileBaseName || 'file').replace(/[^a-zA-Z0-9_-]/g, '')
  const objectPath = `${cleanPrefix}/${cleanName}.${parsed.ext}`

  try {
    const { error } = await supabase.storage.from(bucket).upload(objectPath, parsed.blob, {
      contentType: parsed.mimeType,
      upsert: true,
    })
    if (error) {
      return dataUrl
    }
    return `${STORAGE_REF_PREFIX}${bucket}/${objectPath}`
  } catch {
    return dataUrl
  }
}

/**
 * Batch-resolves `storage://<bucket>/<path>` references into temporary signed HTTPS URLs.
 * Passes existing `data:` and `https:` URLs through unchanged.
 */
export async function resolveSignedUrlsBatch(values = [], expiresIn = 3600) {
  const resultMap = new Map()
  if (!isSupabaseConfigured || !supabase) return resultMap

  const now = Date.now()
  const groupedPaths = new Map()

  for (const val of values) {
    if (!isStorageRef(val)) continue
    const cached = signedUrlCache.get(val)
    if (cached && cached.expiresAt > now + 60000) {
      resultMap.set(val, cached.url)
      continue
    }
    const parsed = parseStorageRef(val)
    if (!parsed) continue
    if (!groupedPaths.has(parsed.bucket)) {
      groupedPaths.set(parsed.bucket, [])
    }
    const list = groupedPaths.get(parsed.bucket)
    if (!list.includes(parsed.path)) {
      list.push(parsed.path)
    }
  }

  await Promise.all(
    Array.from(groupedPaths.entries()).map(async ([bucket, paths]) => {
      try {
        const { data, error } = await supabase.storage
          .from(bucket)
          .createSignedUrls(paths, expiresIn)
        if (error || !Array.isArray(data)) return
        data.forEach((entry, idx) => {
          const path = entry?.path || paths[idx]
          const signedUrl = entry?.signedUrl
          if (path && signedUrl) {
            const refKey = `${STORAGE_REF_PREFIX}${bucket}/${path}`
            signedUrlCache.set(refKey, {
              url: signedUrl,
              expiresAt: now + expiresIn * 1000,
            })
            resultMap.set(refKey, signedUrl)
          }
        })
      } catch {
        // Ignore signing failure for unauthorized or missing objects
      }
    })
  )

  return resultMap
}

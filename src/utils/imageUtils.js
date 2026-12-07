function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(new Error('Could not read selected image file.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not decode image file.'))
    img.src = src
  })
}

/**
 * Resizes and compresses a user-uploaded photo into a lightweight JPEG data URL
 * so it can be persisted cleanly and viewed by workers without storage bucket setup.
 */
export async function compressImageFileToDataUrl(file, maxDimension = 1080, quality = 0.78) {
  if (!file) return ''
  const rawDataUrl = await readAsDataUrl(file)

  try {
    const img = await loadImage(rawDataUrl)
    const width = img.naturalWidth || img.width
    const height = img.naturalHeight || img.height
    if (!width || !height) return rawDataUrl

    const scale = Math.min(1, maxDimension / Math.max(width, height))
    const targetW = Math.max(1, Math.round(width * scale))
    const targetH = Math.max(1, Math.round(height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) return rawDataUrl

    ctx.drawImage(img, 0, 0, targetW, targetH)
    return canvas.toDataURL('image/jpeg', quality)
  } catch {
    return rawDataUrl
  }
}

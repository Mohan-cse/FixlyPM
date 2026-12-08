import { useState, useEffect } from 'react'
import { Download } from 'lucide-react'

/**
 * Renders an "Install App" button whenever Chrome/Android offers a PWA install prompt.
 */
export function PwaInstallButton({ className = '' }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }
    const onInstalled = () => {
      setInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || !deferredPrompt) return null

  const handleInstall = async () => {
    deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice.catch(() => null)
    if (choice?.outcome === 'accepted') {
      setDeferredPrompt(null)
    }
  }

  return (
    <button
      type="button"
      onClick={handleInstall}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-electric-200 bg-electric-50 px-3 py-1.5 text-xs font-bold text-electric-700 hover:bg-electric-100 dark:border-electric-500/30 dark:bg-electric-500/15 dark:text-electric-300 ${className}`}
    >
      <Download className="h-3.5 w-3.5" />
      Install App
    </button>
  )
}

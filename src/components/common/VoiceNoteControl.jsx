import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Trash2, Volume2, AlertCircle } from 'lucide-react'

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(new Error('Could not encode voice recording.'))
    reader.readAsDataURL(blob)
  })
}

/**
 * Browser MediaRecorder voice note widget for elderly/low-typing accessibility.
 */
export function VoiceNoteRecorder({ value, onChange, maxSeconds = 45 }) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  const cleanupRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }

  useEffect(() => cleanupRecording, [])

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    setRecording(false)
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const startRecording = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(
        'Voice recording is not supported in this browser. Use the Call-Back checkbox below instead.'
      )
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const preferredMime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((type) =>
        MediaRecorder.isTypeSupported(type)
      )
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime, audioBitsPerSecond: 24000 })
        : new MediaRecorder(stream)

      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunksRef.current, {
            type: recorder.mimeType || 'audio/webm',
          })
          if (blob.size > 0) {
            const dataUrl = await blobToDataUrl(blob)
            onChange(dataUrl)
          }
        } catch {
          setError('Could not save audio recording.')
        } finally {
          cleanupRecording()
        }
      }

      recorder.start()
      setSeconds(0)
      setRecording(true)
      timerRef.current = window.setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= maxSeconds) {
            stopRecording()
            return maxSeconds
          }
          return prev + 1
        })
      }, 1000)
    } catch {
      cleanupRecording()
      setError('Microphone access was denied. Allow mic permission or choose Call-Back Request.')
    }
  }

  return (
    <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-surface-subtle p-4 dark:border-navy-700 dark:bg-navy-950">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-navy-900 dark:text-white">
            Voice Note (Speak Your Problem — Optional)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Record up to {maxSeconds}s in Tamil or English instead of typing.
          </p>
        </div>

        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-electric-700"
          >
            <Mic className="h-3.5 w-3.5" />
            {value ? 'Re-record Voice' : 'Record Voice Note'}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop ({seconds}s / {maxSeconds}s)
          </button>
        )}
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {value && !recording && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-2.5 dark:border-emerald-500/30 dark:bg-navy-900">
          <audio controls src={value} className="h-9 max-w-full flex-1" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Clean playback widget shown in the Worker Area for customer-recorded voice notes.
 */
export function VoiceNotePlayer({ src, compact = false }) {
  if (!src) return null

  return (
    <div
      className={`rounded-xl border border-electric-200 bg-electric-50/60 dark:border-electric-500/30 dark:bg-electric-500/10 ${
        compact ? 'p-2' : 'p-3'
      }`}
    >
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-electric-700 dark:text-electric-300">
        <Volume2 className="h-3.5 w-3.5" />
        Customer Voice Note
      </p>
      <audio controls src={src} className="h-8 w-full max-w-xs" />
    </div>
  )
}

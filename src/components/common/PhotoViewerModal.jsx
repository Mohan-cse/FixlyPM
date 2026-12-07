import { X, Download, Image as ImageIcon } from 'lucide-react'

/**
 * Reusable trigger button + thumbnail to inspect a customer-uploaded work photo.
 */
export function WorkPhotoTrigger({ booking, onOpen, compact = false }) {
  if (!booking?.imageDataUrl && !booking?.imageAttachmentName) return null

  const openModal = () =>
    onOpen({
      src: booking.imageDataUrl || '',
      title: `${booking.serviceName} — ${booking.bookingId}`,
      fileName: booking.imageAttachmentName || `${booking.bookingId}.jpg`,
    })

  if (compact) {
    return (
      <button
        type="button"
        onClick={openModal}
        className="inline-flex items-center gap-1.5 rounded-lg border border-electric-200 bg-electric-50/70 px-2.5 py-1 text-xs font-bold text-electric-700 hover:bg-electric-100 dark:border-electric-500/30 dark:bg-electric-500/15 dark:text-electric-300"
      >
        <ImageIcon className="h-3.5 w-3.5" />
        View Work Photo
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={openModal}
      className="group inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-surface-subtle p-1.5 pr-3.5 text-xs font-bold text-electric-700 hover:border-electric-400 dark:border-navy-700 dark:bg-navy-950 dark:text-electric-300"
    >
      {booking.imageDataUrl ? (
        <img
          src={booking.imageDataUrl}
          alt="Customer work upload"
          className="h-10 w-12 rounded-lg object-cover transition-transform group-hover:scale-105"
        />
      ) : (
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-electric-100 text-electric-700 dark:bg-electric-500/20 dark:text-electric-300">
          <ImageIcon className="h-4 w-4" />
        </span>
      )}
      <span className="inline-flex items-center gap-1.5">
        <ImageIcon className="h-3.5 w-3.5" />
        View Work Photo
      </span>
    </button>
  )
}

/**
 * Full-screen modal viewer for inspecting customer-uploaded issue photos.
 */
export function PhotoViewerModal({ photo, onClose }) {
  if (!photo) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Customer work photo viewer"
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-navy-700 bg-navy-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-navy-800 px-5 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-2">
            <ImageIcon className="h-4 w-4 shrink-0 text-electric-400" />
            <span className="truncate text-sm font-bold">
              {photo.title || 'Customer Uploaded Photo'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {photo.src && (
              <a
                href={photo.src}
                download={photo.fileName || 'booking-photo.jpg'}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-navy-700"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-navy-800 p-1.5 text-slate-300 hover:bg-navy-700 hover:text-white"
              aria-label="Close photo viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex max-h-[80vh] min-h-[220px] items-center justify-center bg-navy-950 p-4 sm:p-6">
          {photo.src ? (
            <img
              src={photo.src}
              alt={photo.title || 'Customer uploaded work photo'}
              className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
            />
          ) : (
            <div className="max-w-md space-y-2 text-center text-slate-300">
              <ImageIcon className="mx-auto h-10 w-10 text-slate-500" />
              <p className="text-sm font-bold text-white">
                Attached file: {photo.fileName || 'Uploaded photo'}
              </p>
              <p className="text-xs text-slate-400">
                This booking was created before photo image preview storage was enabled. New customer
                bookings with an uploaded photo will show the full image here automatically.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

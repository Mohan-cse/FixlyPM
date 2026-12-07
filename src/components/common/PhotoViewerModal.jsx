import { X, Download, Image as ImageIcon } from 'lucide-react'

/**
 * Full-screen modal viewer for inspecting customer-uploaded issue photos.
 */
export function PhotoViewerModal({ photo, onClose }) {
  if (!photo || !photo.src) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Customer problem photo viewer"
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
            <a
              href={photo.src}
              download={photo.fileName || 'booking-photo.jpg'}
              className="inline-flex items-center gap-1 rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-navy-700"
            >
              <Download className="h-3.5 w-3.5" />
              Save
            </a>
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

        <div className="flex max-h-[80vh] items-center justify-center bg-navy-950 p-3 sm:p-5">
          <img
            src={photo.src}
            alt={photo.title || 'Customer uploaded problem photo'}
            className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
          />
        </div>
      </div>
    </div>
  )
}

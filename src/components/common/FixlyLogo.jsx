import { Wrench } from 'lucide-react'

export function FixlyLogo({ size = 'md', darkText = true, showTagline = false }) {
  const iconSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-xl',
    lg: 'h-11 w-11 rounded-xl',
  }

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative flex items-center justify-center bg-navy-900 text-white shadow-sm ${iconSizes[size]}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-electric-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        </svg>
        <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-electric-600 ring-2 ring-white">
          <Wrench className="h-2.5 w-2.5 text-white" />
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${textSizes[size]} ${
            darkText ? 'text-navy-900' : 'text-white'
          }`}
        >
          Fixly<span className="text-electric-600">PM</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[11px] font-medium ${
              darkText ? 'text-slate-500' : 'text-slate-300'
            }`}
          >
            Your Home. Our Priority.
          </span>
        )}
      </div>
    </div>
  )
}

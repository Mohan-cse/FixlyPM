import { useId } from 'react'

export function FixlyLogo({ size = 'md', darkText = true, showTagline = false }) {
  const uid = useId()
  const bgId = `fxlogo-bg-${uid}`
  const roofId = `fxlogo-roof-${uid}`

  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  }

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        className={`${iconSizes[size]} shrink-0 drop-shadow-sm`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#111D3A" />
            <stop offset="100%" stopColor="#070D1C" />
          </linearGradient>
          <linearGradient id={roofId} x1="12" y1="12" x2="52" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill={`url(#${bgId})`}
          stroke="#1E3A8A"
          strokeWidth="2"
        />
        <path
          d="M12 29L32 13L52 29"
          stroke={`url(#${roofId})`}
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 28V49M23 28H39M23 38H34"
          stroke="#F8FAFC"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="45.5" cy="45.5" r="9.5" fill="#10B981" stroke="#0B1328" strokeWidth="2.5" />
        <path
          d="M41.5 45.6L44.2 48.3L49.8 42.7"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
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

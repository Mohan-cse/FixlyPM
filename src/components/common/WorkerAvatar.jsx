import { ShieldCheck } from 'lucide-react'

export function WorkerAvatar({ worker, size = 'md', showStatus = true }) {
  const initials = (worker?.name || 'FP')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sizeClasses = {
    sm: 'h-10 w-10 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-20 w-20 text-xl',
  }

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`flex items-center justify-center rounded-2xl font-bold text-white shadow-sm ${
          worker?.avatarBg || 'bg-navy-800'
        } ${sizeClasses[size]}`}
      >
        {initials}
      </div>
      {showStatus && (
        <span
          title={worker?.isOnline ? 'Online (Demo)' : 'Offline (Demo)'}
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
            worker?.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  )
}

export function DemoVerifiedBadge() {
  return (
    <span
      title="Sample verification badge for frontend demonstration only"
      className="inline-flex items-center gap-1 rounded-full bg-electric-50 px-2.5 py-0.5 text-xs font-semibold text-electric-700 border border-electric-200"
    >
      <ShieldCheck className="h-3.5 w-3.5" />
      Demo Verified
    </span>
  )
}

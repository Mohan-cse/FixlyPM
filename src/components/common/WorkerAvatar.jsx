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
          title={worker?.isOnline ? 'Online' : 'Offline'}
          className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-navy-900 ${
            worker?.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  )
}

export function DemoVerifiedBadge({ worker = null }) {
  const status = worker?.verificationStatus
  const isVerified = worker ? Boolean(worker.demoVerified || status === 'verified') : true
  const isRejected = worker && status === 'rejected'

  if (isRejected) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300">
        <ShieldCheck className="h-3.5 w-3.5" />
        ID Resubmit Needed
      </span>
    )
  }

  if (!isVerified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
        <ShieldCheck className="h-3.5 w-3.5" />
        {worker?.idProofDataUrl ? 'ID Submitted (Review)' : 'Verification Pending'}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
      <ShieldCheck className="h-3.5 w-3.5" />
      ID Verified Pro
    </span>
  )
}

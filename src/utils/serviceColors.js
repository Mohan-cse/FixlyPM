const SERVICE_ACCENT_MAP = {
  electrician:
    'bg-amber-50 text-amber-600 ring-1 ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  plumber:
    'bg-sky-50 text-sky-600 ring-1 ring-sky-200/70 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
  carpenter:
    'bg-orange-50 text-orange-600 ring-1 ring-orange-200/70 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30',
  'ac-repair':
    'bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/70 dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-cyan-500/30',
  cleaning:
    'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  painting:
    'bg-violet-50 text-violet-600 ring-1 ring-violet-200/70 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30',
  'appliance-repair':
    'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
  'pest-control':
    'bg-teal-50 text-teal-600 ring-1 ring-teal-200/70 dark:bg-teal-500/15 dark:text-teal-300 dark:ring-teal-500/30',
  'ro-purifier':
    'bg-blue-50 text-blue-600 ring-1 ring-blue-200/70 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30',
  'home-maintenance':
    'bg-rose-50 text-rose-600 ring-1 ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
}

export function getServiceAccentClass(serviceId) {
  return (
    SERVICE_ACCENT_MAP[serviceId] ||
    'bg-electric-50 text-electric-600 ring-1 ring-electric-200/70 dark:bg-electric-500/15 dark:text-electric-300 dark:ring-electric-500/30'
  )
}

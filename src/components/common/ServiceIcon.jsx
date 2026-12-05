import {
  Zap,
  Droplets,
  Hammer,
  Wind,
  Sparkles,
  Paintbrush,
  Wrench,
  Bug,
  GlassWater,
  Home,
} from 'lucide-react'

const ICON_MAP = {
  Zap,
  Droplets,
  Hammer,
  Wind,
  Sparkles,
  Paintbrush,
  Wrench,
  Bug,
  GlassWater,
  Home,
}

export function ServiceIcon({ name, className = 'h-6 w-6' }) {
  const Icon = ICON_MAP[name] || Wrench
  return <Icon className={className} aria-hidden="true" />
}

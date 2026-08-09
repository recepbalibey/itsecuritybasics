import type { ReactNode } from 'react'
import { Check, AlertTriangle, Info, Ban } from 'lucide-react'

type Tone = 'neutral' | 'accent' | 'muted' | 'blocked'

interface StatusProps {
  tone?: Tone
  icon?: 'check' | 'alert' | 'info' | 'off' | 'none'
  children: ReactNode
  className?: string
}

const icons = {
  check: Check,
  alert: AlertTriangle,
  info: Info,
  off: Ban,
}

export function Status({ tone = 'neutral', icon = 'none', children, className }: StatusProps) {
  const Icon = icon === 'none' ? null : icons[icon]
  return (
    <span className={`status status--${tone} ${className ?? ''}`}>
      {Icon ? <Icon size={15} strokeWidth={1.75} aria-hidden /> : null}
      <span>{children}</span>
    </span>
  )
}

type TagTone =
  | 'high'
  | 'medium'
  | 'low'
  | 'protected'
  | 'compromised'
  | 'active'
  | 'accent'
  | 'neutral'

interface TagProps {
  tone?: TagTone
  children: ReactNode
}

export function Tag({ tone = 'neutral', children }: TagProps) {
  return (
    <span className={`tag tag--${tone}`} aria-label={typeof children === 'string' ? children : undefined}>
      {children}
    </span>
  )
}
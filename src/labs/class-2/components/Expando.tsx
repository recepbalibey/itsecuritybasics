import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface ExpandoProps {
  label: string
  children: ReactNode
  defaultOpen?: boolean
}

/* Progressive disclosure: a collapsed panel used for "Why?", "Technical
   details", and "Show the mathematics". */
export function Expando({ label, children, defaultOpen = false }: ExpandoProps) {
  return (
    <details className="c2-expando" open={defaultOpen}>
      <summary className="c2-expando__summary text-label muted">
        <ChevronDown size={15} strokeWidth={1.75} aria-hidden />
        {label}
      </summary>
      <div className="c2-expando__body">{children}</div>
    </details>
  )
}
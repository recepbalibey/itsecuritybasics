import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { useI18n } from '../../../i18n'

interface C2ExpandProps {
  label: string
  children: ReactNode
  defaultOpen?: boolean
  muted?: boolean
}

/** Compact expandable panel used for progressive disclosure. */
export function C2Expand({ label, children, defaultOpen = false, muted }: C2ExpandProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(defaultOpen)
  const labelId = `c2-x-${label.replace(/\W+/g, '-')}`
  return (
    <div className={`c2-expand${muted ? ' c2-expand--muted' : ''}`}>
      <button
        type="button"
        className="c2-expand__toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={labelId}
      >
        <span className="text-label">{label}</span>
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden className="c2-expand__chevron" />
      </button>
      {open ? (
        <div id={labelId} className="c2-expand__body">
          {children}
          <button type="button" className="c2-expand__close" onClick={() => setOpen(false)}>
            {t('c2.common.collapse')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
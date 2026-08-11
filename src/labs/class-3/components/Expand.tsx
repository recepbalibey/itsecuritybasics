import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { useI18n } from '../../../i18n'

interface C3ExpandProps {
  label: string
  children: ReactNode
  defaultOpen?: boolean
}

/** Compact expandable panel (progressive disclosure), same as Class 2. */
export function C3Expand({ label, children, defaultOpen = false }: C3ExpandProps) {
  const { t } = useI18n()
  const [open, setOpen] = useState(defaultOpen)
  const labelId = `c3-x-${label.replace(/\W+/g, '-')}`
  return (
    <div className="c2-expand">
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
            {t('c3.common.collapse')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
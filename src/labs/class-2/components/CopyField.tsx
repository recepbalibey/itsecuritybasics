import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface CopyFieldProps {
  label: string
  value: string
  mono?: boolean
}

/* Monospace crypto output with a copy action. Long values wrap; they never
   force horizontal scrolling. */
export function CopyField({ label, value, mono = true }: CopyFieldProps) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard unavailable */
    }
  }
  return (
    <div className="c2-copyfield">
      <span className="text-label faint">{label}</span>
      <div className="c2-copyfield__row">
        <code className={`c2-copyfield__value${mono ? '' : ' c2-copyfield__value--plain'}`} tabIndex={0}>
          {value}
        </code>
        <button
          type="button"
          className="iconbtn c2-copyfield__btn"
          onClick={copy}
          aria-label={`${copied ? 'Copied' : 'Copy'}: ${label}`}
          title={copied ? 'Copied' : 'Copy'}
        >
          {copied ? <Check size={16} strokeWidth={1.75} aria-hidden /> : <Copy size={16} strokeWidth={1.75} aria-hidden />}
        </button>
      </div>
    </div>
  )
}
import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { useI18n } from '../../../i18n'

interface CryptoValueProps {
  label: string
  value: string
  mono?: boolean
}

/** Long cryptographic output: wrapped, selectable, with a copy button. */
export function CryptoValue({ label, value, mono = true }: CryptoValueProps) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  if (!value) return null

  return (
    <div className="crypto-value">
      <div className="crypto-value__head">
        <span className="text-label muted">{label}</span>
        <button
          type="button"
          className="iconbtn iconbtn--mini"
          onClick={copy}
          aria-label={t('c2.common.copyValue')}
          title={t('c2.common.copyValue')}
        >
          {copied ? <Check size={14} strokeWidth={1.75} aria-hidden /> : <Copy size={14} strokeWidth={1.75} aria-hidden />}
        </button>
      </div>
      <code className={mono ? 'crypto-value__text' : 'crypto-value__text crypto-value__text--plain'} dir="ltr">
        {value}
      </code>
    </div>
  )
}
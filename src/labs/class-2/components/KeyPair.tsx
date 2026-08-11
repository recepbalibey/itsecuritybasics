import { KeyRound, Lock } from 'lucide-react'

interface KeyCardProps {
  owner: string
  publicLabel: string
  publicValue: string
  publicNote: string
  privateLabel: string
  privateValue: string
  privateNote: string
}

/* Visual key pair: one card reads public (shareable), the other private
   (kept secret). No literal lock/box metaphor , just clear labeling. */
export function KeyPair({
  owner,
  publicLabel,
  publicValue,
  publicNote,
  privateLabel,
  privateValue,
  privateNote,
}: KeyCardProps) {
  return (
    <div className="c2-keypair">
      <span className="text-label muted">{owner}</span>
      <div className="c2-keypair__grid">
        <div className="c2-keypair__card c2-keypair__card--public">
          <span className="c2-keypair__icon">
            <KeyRound size={16} strokeWidth={1.5} aria-hidden />
          </span>
          <span>
            <span className="c2-keypair__name text-label">{publicLabel}</span>
            <code className="c2-keypair__value">{publicValue}</code>
            <span className="muted c2-keypair__note">{publicNote}</span>
          </span>
        </div>
        <div className="c2-keypair__card c2-keypair__card--private">
          <span className="c2-keypair__icon">
            <Lock size={16} strokeWidth={1.5} aria-hidden />
          </span>
          <span>
            <span className="c2-keypair__name text-label">{privateLabel}</span>
            <code className="c2-keypair__value">{privateValue}</code>
            <span className="muted c2-keypair__note">{privateNote}</span>
          </span>
        </div>
      </div>
    </div>
  )
}
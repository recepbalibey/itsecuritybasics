import { useState } from 'react'
import { ArrowRight, KeyRound, Send } from 'lucide-react'
import { LabFrame, Callout, RuleLine, SimBadge } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { eveKey, serverKey, toyDecrypt, toyEncrypt } from '../logic/toykey'

interface FakeKeyProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

const SECRET = 881

export function FakeKey({ num, isDone, onComplete }: FakeKeyProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const server = serverKey()
  const eve = eveKey()
  const [chosen, setChosen] = useState<'server' | 'eve' | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)

  const send = (kind: 'server' | 'eve') => {
    const key = kind === 'server' ? server : eve
    const cipher = toyEncrypt(SECRET, key)
    setChosen(kind)
    setSent(cipher)
    setRevealed(false)
  }

  const reveal = () => {
    setRevealed(true)
    if (!isDone) onComplete()
  }

  const trap = chosen === 'eve'

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.fakekey.question')}>
          <p className="muted">{t('c3.fakekey.lead')}</p>
        </Callout>

        <div className="c3-panel">
          <span className="text-label">{t('c3.fakekey.scenarioLabel')}</span>
          <p className="muted">{t('c3.fakekey.scenarioBody')}</p>
          <div className="row">
            <SimBadge />
          </div>
        </div>

        <div className="grid-2">
          <KeyCard
            isActive={chosen === 'server'}
            label={t('c3.fakekey.cardA')}
            n={server.n}
            e={server.e}
            onSelect={() => send('server')}
          />
          <KeyCard
            isActive={chosen === 'eve'}
            label={t('c3.fakekey.cardB')}
            n={eve.n}
            e={eve.e}
            onSelect={() => send('eve')}
          />
        </div>

        <div className="c3-panel">
          <span className="text-label">{t('c3.fakekey.choiceLabel')}</span>
          <div className="c3-secret">
            <span className="text-label muted">{t('c3.fakekey.messageLabel')}</span>
            <code className="c3-secret__val">K &#183;&#183; {SECRET}</code>
          </div>
          <p className="muted">{t('c3.fakekey.secretPlaceholder')}</p>
        </div>

        {sent ? (
          <div className="stack-3">
            <CryptoValue label="K  →  ciphertext" value={sent} />
            <div className="row">
              <Button onClick={reveal}>
                <Send size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.fakekey.revealBtn')}
              </Button>
            </div>
          </div>
        ) : (
          <RuleLine>{t('c3.fakekey.chooseHint')}</RuleLine>
        )}

        {revealed ? (
          trap ? (
            <div className="stack-2">
              <Status tone="blocked" icon="alert">
                {t('c3.fakekey.trapTitle')}
              </Status>
              <p className="muted">
                {t('c3.fakekey.trapBody')} , {toyDecrypt(sent ?? '', eve)} = the secret, recomputed by Eve’s key.
              </p>
            </div>
          ) : (
            <div className="stack-2">
              <Status tone="accent" icon="check">
                {t('c3.fakekey.safeTitle')}
              </Status>
              <p className="muted">{t('c3.fakekey.safeBody')}</p>
            </div>
          )
        ) : null}

        {revealed ? (
          <>
            <Callout tone="neutral" label={t('c3.fakekey.pointLabel')}>
              <p className="muted">{t('c3.fakekey.pointBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </LabFrame>
  )
}

interface KeyCardProps {
  isActive: boolean
  label: string
  n: bigint
  e: bigint
  onSelect: () => void
}

function KeyCard({ isActive, label, n, e, onSelect }: KeyCardProps) {
  const { t } = useI18n()
  return (
    <button
      type="button"
      className={`c3-keycard${isActive ? ' is-active' : ''}`}
      onClick={onSelect}
      aria-pressed={isActive}
    >
      <span className="c3-keycard__head">
        <KeyRound size={16} strokeWidth={1.5} aria-hidden />
        <span className="text-label">{label}</span>
      </span>
      <span className="c3-keycard__body">
        <span className="c3-keycard__row">
          <span className="text-label muted">n</span>
          <code>{n.toString()}</code>
        </span>
        <span className="c3-keycard__row">
          <span className="text-label muted">e</span>
          <code>{e.toString()}</code>
        </span>
      </span>
      <span className="text-label accent-text">{t('c3.fakekey.absentKey')}</span>
    </button>
  )
}
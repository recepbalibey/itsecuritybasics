import { useState } from 'react'
import { ArrowRight, Key, Mail, Lock, Unlock } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass7Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { pgpResult, PGP_VS_SMIME_COMPARISON } from '../logic/protocol'
import type { PgpKeyPair, PGPOperation } from '../logic/protocol'
import type { Lab7Action, Lab7State } from '../types'

const ALICE_KEY: PgpKeyPair = {
  publicKey: 'alice-pub-0xA1B2C3',
  privateKey: 'alice-priv-0xA1B2C3',
}

const BOB_KEY: PgpKeyPair = {
  publicKey: 'bob-pub-0xD4E5F6',
  privateKey: 'bob-priv-0xD4E5F6',
}

const OPERATIONS: { key: PGPOperation; labelKey: string }[] = [
  { key: 'sign', labelKey: 'c7.pgp.opSign' },
  { key: 'encrypt', labelKey: 'c7.pgp.opEncrypt' },
  { key: 'sign-encrypt', labelKey: 'c7.pgp.opSignEncrypt' },
]

interface Props {
  num: number
  isDone: boolean
  state: Lab7State
  dispatch: (a: Lab7Action) => void
  onComplete: () => void
}

export function PgpLab({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass7Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1)
  const [message, setMessage] = useState('')
  const [operation, setOperation] = useState<PGPOperation>('sign')
  const [result, setResult] = useState<ReturnType<typeof pgpResult> | null>(null)
  const [operationTried, setOperationTried] = useState(false)
  const [trustChoice, setTrustChoice] = useState<string | null>(null)
  const [trustFeedback, setTrustFeedback] = useState<string | null>(null)
  const [keyringUnderstood, setKeyringUnderstood] = useState(false)
  const [dispatched, setDispatched] = useState(false)

  const handleSend = () => {
    if (!message.trim()) return
    const r = pgpResult(operation, ALICE_KEY, BOB_KEY, message)
    setResult(r)
    setOperationTried(true)
  }

  const handleKeyringClick = () => {
    setKeyringUnderstood(true)
  }

  const handleTrustChoice = (choice: string) => {
    setTrustChoice(choice)
    if (choice === 'verify' || choice === 'channel') {
      setTrustFeedback(t('c7.pgp.trustCorrect'))
      if (!dispatched) {
        dispatch({ type: 'ADD_PGP', ok: true })
        setDispatched(true)
      }
    } else {
      setTrustFeedback(t('c7.pgp.trustWrong'))
    }
  }

  const canContinue = keyringUnderstood && operationTried && trustChoice !== null && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c4-modes" role="tablist" aria-label={t('c7.pgp.phasesLabel')}>
          {[1, 2, 3, 4].map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={phase === p}
              className={'c4-modes__btn' + (phase === p ? ' is-active' : '')}
              onClick={() => setPhase(p as 1 | 2 | 3 | 4)}
            >
              {t(`c7.pgp.phase${p}Tab`)}
            </button>
          ))}
        </div>

        {phase === 1 ? (
          <>
            <Callout label={t('c7.pgp.phase1Title')}>
              <p className="muted">{t('c7.pgp.phase1Lead')}</p>
            </Callout>

            <div className="c7-keyring">
              <div className="c2-panel">
                <span className="text-label">{t('c7.pgp.aliceKeys')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <Lock size={14} strokeWidth={1.5} aria-hidden />
                    <span className="mono">{ALICE_KEY.publicKey}</span>
                    <span className="tag tag--accent">{t('c7.pgp.publicKey')}</span>
                  </div>
                  <div className="c6-state__row">
                    <Unlock size={14} strokeWidth={1.5} aria-hidden />
                    <span className="mono">{ALICE_KEY.privateKey}</span>
                    <span className="tag tag--neutral">{t('c7.pgp.privateKey')}</span>
                  </div>
                </div>
              </div>

              <div className="c2-panel">
                <span className="text-label">{t('c7.pgp.bobKeys')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <Lock size={14} strokeWidth={1.5} aria-hidden />
                    <span className="mono">{BOB_KEY.publicKey}</span>
                    <span className="tag tag--accent">{t('c7.pgp.publicKey')}</span>
                  </div>
                  <div className="c6-state__row">
                    <Unlock size={14} strokeWidth={1.5} aria-hidden />
                    <span className="mono">{BOB_KEY.privateKey}</span>
                    <span className="tag tag--neutral">{t('c7.pgp.privateKey')}</span>
                  </div>
                </div>
              </div>
            </div>

            {!keyringUnderstood ? (
              <div className="row">
                <Button onClick={handleKeyringClick}>
                  <Key size={14} strokeWidth={1.75} aria-hidden />
                  {t('c7.pgp.understandBtn')}
                </Button>
              </div>
            ) : (
              <Status tone="accent" icon="check">
                {t('c7.pgp.keyringDone')}
              </Status>
            )}
          </>
        ) : phase === 2 ? (
          <>
            <Callout label={t('c7.pgp.phase2Title')}>
              <p className="muted">{t('c7.pgp.phase2Lead')}</p>
            </Callout>

            <div className="c2-panel">
              <span className="text-label">{t('c7.pgp.messageLabel')}</span>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('c7.pgp.messagePlaceholder')}
                disabled={isDone}
                style={{ marginTop: 'var(--space-2)', width: '100%' }}
              />
            </div>

            <div className="row" style={{ gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              {OPERATIONS.map((op) => (
                <Button
                  key={op.key}
                  variant={operation === op.key ? 'primary' : 'secondary'}
                  onClick={() => {
                    setOperation(op.key)
                    setResult(null)
                  }}
                  disabled={isDone}
                >
                  {t(op.labelKey)}
                </Button>
              ))}
            </div>

            <div className="row" style={{ marginTop: 'var(--space-2)' }}>
              <Button onClick={handleSend} disabled={!message.trim() || isDone}>
                <Mail size={14} strokeWidth={1.75} aria-hidden />
                {t('c7.pgp.sendBtn')}
              </Button>
            </div>

            {result ? (
              <div className="c2-panel">
                <span className="text-label">{t('c7.pgp.resultTitle')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.pgp.transported')}:</span>
                    <span className="mono">{result.transported}</span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.pgp.integrity')}:</span>
                    <span className={'tag' + (result.integrityVerified ? ' tag--accent' : ' tag--neutral')}>
                      {result.integrityVerified ? t('c7.pgp.verified') : t('c7.pgp.notVerified')}
                    </span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.pgp.canDecrypt')}:</span>
                    <span className={'tag' + (result.canDecrypt ? ' tag--accent' : ' tag--neutral')}>
                      {result.canDecrypt ? t('c7.pgp.yes') : t('c7.pgp.no')}
                    </span>
                  </div>
                  <div className="c6-state__row">
                    <span className="text-label muted">{t('c7.pgp.signerVerified')}:</span>
                    <span className={'tag' + (result.signerVerified ? ' tag--accent' : ' tag--neutral')}>
                      {result.signerVerified ? t('c7.pgp.verified') : t('c7.pgp.notVerified')}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        ) : phase === 3 ? (
          <>
            <Callout label={t('c7.pgp.phase3Title')}>
              <p className="muted">{t('c7.pgp.phase3Lead')}</p>
            </Callout>

            {trustChoice === null ? (
              <div className="c2-panel">
                <span className="text-label">{t('c7.pgp.trustQuestion')}</span>
                <div className="stack-2" style={{ marginTop: 'var(--space-2)' }}>
                  {(['blind', 'verify', 'channel'] as const).map((c) => (
                    <Button
                      key={c}
                      variant="secondary"
                      onClick={() => handleTrustChoice(c)}
                      disabled={isDone}
                      style={{ width: '100%', justifyContent: 'flex-start' }}
                    >
                      {t(`c7.pgp.trust.${c}`)}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <Status
                tone={trustChoice !== 'blind' ? 'accent' : 'neutral'}
                icon={trustChoice !== 'blind' ? 'check' : 'info'}
              >
                {trustFeedback}
              </Status>
            )}
          </>
        ) : (
          <>
            <Callout label={t('c7.pgp.phase4Title')}>
              <p className="muted">{t('c7.pgp.phase4Lead')}</p>
            </Callout>

            <div className="c2-panel">
              <span className="text-label">{t('c7.pgp.comparisonTitle')}</span>
              <div className="c6-rule-table" style={{ marginTop: 'var(--space-2)' }}>
                <table>
                  <thead>
                    <tr>
                      <th></th>
                      <th>{t('c7.pgp.pgpLabel')}</th>
                      <th>{t('c7.pgp.smimeLabel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="text-label">{t('c7.pgp.trustModel')}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.pgp.trustModel}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.smime.trustModel}</td>
                    </tr>
                    <tr>
                      <td className="text-label">{t('c7.pgp.keyDist')}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.pgp.keyDistribution}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.smime.keyDistribution}</td>
                    </tr>
                    <tr>
                      <td className="text-label">{t('c7.pgp.typicalEnv')}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.pgp.typicalEnv}</td>
                      <td className="muted">{PGP_VS_SMIME_COMPARISON.smime.typicalEnv}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c7.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

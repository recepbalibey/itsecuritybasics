import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { DEBRIEF_ITEMS } from '../data'
import type { Lab2State, MilestoneId } from '../types'

interface DebriefLabProps {
  num: number
  isDone: boolean
  state: Lab2State
  onComplete: () => void
  onContinue: () => void
}

const SUMMARY_ITEMS = [0, 1, 2, 3, 4]

export function DebriefLab({ num, isDone, state, onComplete, onContinue }: DebriefLabProps) {
  const { t } = useI18n()
  const { labs, primitives, primitiveLabels } = useClass2Copy()
  const lab = labs[num - 1]

  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const completeOnce = () => {
    if (submitted && !isDone) onComplete()
  }

  const submit = () => {
    setSubmitted(true)
    completeOnce()
  }

  const ms = new Set(state.milestones)
  const yes = (id: string) => ms.has(id as MilestoneId)

  const outcomes: { key: string; label: string }[] = [
    { key: 'cipher-broken', label: t('c2.debrief.out.cipher') },
    { key: 'aes-understood', label: t('c2.debrief.out.aes') },
    { key: 'key-exchange-understood', label: t('c2.debrief.out.kex') },
    { key: 'hash-understood', label: t('c2.debrief.out.hash') },
    { key: 'signature-verified', label: t('c2.debrief.out.sig') },
  ]

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <div className="c2-debrief">
          <span className="text-label">{t('c2.debrief.askTitle')}</span>
          <p className="muted">{t('c2.debrief.askBody')}</p>
          <div className="c2-debrief__items">
            {DEBRIEF_ITEMS.map((key) => (
              <div key={key} className="c2-debrief__item">
                <span className="c2-debrief__label">{primitiveLabels[key]}</span>
                <input
                  className="input"
                  value={answers[key] ?? ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [key]: e.target.value }))}
                  disabled={submitted}
                  placeholder={t('c2.debrief.fill')}
                  aria-label={primitiveLabels[key]}
                />
                {submitted ? (
                  <span className="muted c2-debrief__model">
                    {primitives[key]}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
          {!submitted ? (
            <div className="row">
              <Button onClick={submit} disabled={DEBRIEF_ITEMS.some((k) => !answers[k]?.trim())}>
                {t('c2.debrief.submit')}
              </Button>
            </div>
          ) : (
            <Callout tone="neutral" label={t('c2.debrief.model')}>
              <p className="muted">{t('c2.debrief.modelBody')}</p>
            </Callout>
          )}
        </div>

        {submitted ? (
          <div className="completion">
            <span className="completion__badge" aria-hidden>
              <Check size={20} strokeWidth={1.5} />
            </span>
            <span className="text-section">{t('c2.debrief.doneTitle')}</span>
            <div className="c2-outcomes" role="list">
              {outcomes.map((o) => (
                <div key={o.key} className="c2-outcomes__row" role="listitem">
                  <Status tone={yes(o.key) ? 'accent' : 'muted'} icon={yes(o.key) ? 'check' : 'none'}>
                    {yes(o.key) ? t('c2.debrief.yes') : t('c2.debrief.no')}
                  </Status>
                  <span className="muted">{o.label}</span>
                </div>
              ))}
              <div className="c2-outcomes__row" role="listitem">
                <Status tone="accent" icon="check">
                  {state.challengeCorrect} / {state.challengeTotal || 4}
                </Status>
                <span className="muted">{t('c2.debrief.out.challenge')}</span>
              </div>
            </div>
          </div>
        ) : null}

        {submitted ? (
          <>
            <div className="c2-panel">
              <span className="text-label">{t('c2.debrief.mapTitle')}</span>
              <div className="c2-cmap">
                <div className="c2-cmap__root">Cryptography</div>
                <div className="c2-cmap__branch">
                  <div className="c2-cmap__branch-title">{t('c2.debrief.mapConf')}</div>
                  <div className="c2-cmap__branch-child">{t('c2.debrief.mapEnc')}</div>
                  <div className="c2-cmap__branch-sub">
                    {t('c2.debrief.mapSym')} · AES
                  </div>
                  <div className="c2-cmap__branch-sub">{t('c2.debrief.mapAsym')}</div>
                </div>
                <div className="c2-cmap__branch">
                  <div className="c2-cmap__branch-title">{t('c2.debrief.mapInt')}</div>
                  <div className="c2-cmap__branch-child">{t('c2.debrief.mapHash')}</div>
                  <div className="c2-cmap__branch-child">{t('c2.debrief.mapSig')}</div>
                  <div className="c2-cmap__branch-sub">HMAC</div>
                </div>
                <RuleLine>{t('c2.debrief.mapNote')}</RuleLine>
              </div>
            </div>

            <div className="c2-panel">
              <span className="text-label">{t('c2.debrief.summaryTitle')}</span>
              <ol className="c2-summary">
                {SUMMARY_ITEMS.map((i) => (
                  <li key={i} className="c2-summary__item">
                    <span className="text-mono accent-text">{i + 1}</span>
                    <span className="muted">{t(`c2.debrief.summary.${i}`)}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="row">
              <Button onClick={onContinue}>
                {t('c2.debrief.finish')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </LabFrame>
  )
}
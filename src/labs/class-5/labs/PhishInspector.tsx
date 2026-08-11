import { useState, useMemo } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass5Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { PHISHING_EMAIL, EMAIL_INDICATORS } from '../data'
import type { Lab5Action, Lab5State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab5State
  dispatch: (a: Lab5Action) => void
  onComplete: () => void
}

type Decision = 'open' | 'report' | 'ignore' | 'contact'

function highlightEmailBody(body: string, indicators: typeof EMAIL_INDICATORS, foundIds: string[]): React.ReactNode[] {
  const patterns = indicators.map((ind) => ({
    id: ind.id,
    text: ind.highlight,
    explanation: ind.explanation,
    found: foundIds.includes(ind.id),
  }))

  const matches: { start: number; end: number; id: string; explanation: string }[] = []
  for (const p of patterns) {
    let idx = -1
    let pos = 0
    while ((idx = body.indexOf(p.text, pos)) !== -1) {
      matches.push({ start: idx, end: idx + p.text.length, id: p.id, explanation: p.explanation })
      pos = idx + 1
    }
  }
  matches.sort((a, b) => a.start - b.start)

  const nodes: React.ReactNode[] = []
  let cursor = 0
  for (const m of matches) {
    if (m.start > cursor) {
      nodes.push(body.slice(cursor, m.start))
    }
    const isFound = foundIds.includes(m.id)
    nodes.push(
      <mark
        key={`${m.id}-${m.start}`}
        className={`c5-email__mark${isFound ? ' is-found' : ''}`}
        title={m.explanation}
        data-indicator={m.id}
        data-found={isFound ? 'true' : 'false'}
      >
        {body.slice(m.start, m.end)}
      </mark>,
    )
    cursor = m.end
  }
  if (cursor < body.length) {
    nodes.push(body.slice(cursor))
  }

  return nodes
}

export function PhishInspector({ num, isDone, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass5Copy()
  const lab = labs[num - 1]

  const [foundIds, setFoundIds] = useState<string[]>([])
  const [decision, setDecision] = useState<Decision | null>(null)

  const totalIndicators = EMAIL_INDICATORS.length
  const foundCount = foundIds.length
  const decisionCorrect = decision === 'report'
  const canContinue = decision !== null && !isDone

  const bodyNodes = useMemo(
    () => highlightEmailBody(PHISHING_EMAIL.body, EMAIL_INDICATORS, foundIds),
    [foundIds],
  )

  const handleMarkClick = (indicatorId: string) => {
    if (isDone) return
    setFoundIds((prev) => {
      if (prev.includes(indicatorId)) return prev
      const next = [...prev, indicatorId]
      dispatch({ type: 'SET_INDICATORS', count: next.length })
      return next
    })
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c5.phish.question')}>
          <p className="muted">{t('c5.phish.lead')}</p>
        </Callout>

        <div className="c5-email" onClick={(e) => {
          const target = e.target as HTMLElement
          if (target.tagName === 'MARK') {
            const id = target.getAttribute('data-indicator')
            if (id) handleMarkClick(id)
          }
        }}>
          <div className="c5-email__head">
            <div className="c5-email__field">
              <span className="text-label muted">From</span>
              <span className="mono">{PHISHING_EMAIL.from}</span>
            </div>
            <div className="c5-email__field">
              <span className="text-label muted">Subject</span>
              <span>{PHISHING_EMAIL.subject}</span>
            </div>
          </div>
          <div className="c5-email__body">
            {bodyNodes}
          </div>
        </div>

        <div className="row">
          <Search size={16} strokeWidth={1.5} aria-hidden />
          <span className="muted">
            {t('c5.phish.foundCount', { n: foundCount, total: totalIndicators })}
          </span>
        </div>

        <Callout label={t('c5.phish.decisionTitle')}>
          <p className="muted" style={{ marginBottom: 'var(--space-3)' }}>{t('c5.phish.decisionPrompt')}</p>
          <div className="c2-options">
            {(['open', 'report', 'ignore', 'contact'] as Decision[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`c2-options__btn${decision === key ? (decisionCorrect && key === 'report' ? ' is-correct' : key === decision ? ' is-wrong' : '') : ''}`}
                onClick={() => { if (!isDone) setDecision(key) }}
                disabled={isDone}
                aria-pressed={decision === key}
              >
                {t(`c5.phish.decision.${key}`)}
              </button>
            ))}
          </div>
        </Callout>

        {decision !== null ? (
          <Status
            tone={decisionCorrect ? 'accent' : 'neutral'}
            icon={decisionCorrect ? 'check' : 'info'}
          >
            {decisionCorrect ? t('c5.phish.correct') : t('c5.phish.wrong')}
          </Status>
        ) : null}

        {canContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c5.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

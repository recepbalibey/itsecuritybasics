import { useState } from 'react'
import { ArrowRight, ArrowUp, ArrowDown, Eye } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass4Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { analyzePassword } from '../logic/password'
import { RANK_EXAMPLES } from '../data'
import type { Lab4Action, Lab4State } from '../types'

interface Props {
  num: number
  isDone: boolean
  state: Lab4State
  dispatch: (a: Lab4Action) => void
  onComplete: () => void
}

export function Strength({ num, isDone, state, dispatch, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass4Copy()
  const lab = labs[num - 1]

  const [input, setInput] = useState('')
  const [analysis, setAnalysis] = useState<ReturnType<typeof analyzePassword> | null>(null)
  const [sorted, setSorted] = useState<string[]>(Object.keys(RANK_EXAMPLES))
  const [rankChecked, setRankChecked] = useState(false)

  const runAnalyze = () => {
    const a = analyzePassword(input)
    setAnalysis(a)
    dispatch({ type: 'ADD_ANALYZE' })
  }

  const move = (i: number, dir: number) => {
    const next = [...sorted]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setSorted(next)
    setRankChecked(false)
  }

  const checkRank = () => {
    setRankChecked(true)
    const expected = ['easy', 'transformed', 'phrase', 'random']
    let correct = 0
    for (let i = 0; i < 4; i++) if (sorted[i] === expected[i]) correct++
    dispatch({ type: 'SET_RANK', correct, total: 4 })
  }

  const allDone = isDone || (analysis !== null && rankChecked)
  const showContinue = allDone && !isDone

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c4.strength.question')}>
          <p className="muted">{t('c4.strength.analyzerLead')}</p>
        </Callout>

        <div className="stack-3 c2-pane">
          <label className="field">
            <span className="text-label muted">{t('c4.strength.inputLabel')}</span>
            <input className="input" type="text" autoComplete="off" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') runAnalyze() }} />
          </label>
          <div className="row">
            <Button onClick={runAnalyze} disabled={!input.trim()}>
              <Eye size={16} strokeWidth={1.75} aria-hidden />
              {t('c4.strength.analyzeBtn')}
            </Button>
          </div>
          {analysis ? (
            <div className="stack-2">
              <div className="c4-meta">
                <div className="c4-meta__item">
                  <span className="text-label muted">{t('c4.strength.lengthLabel')}</span>
                  <span className="c4-meta__val">{analysis.length}</span>
                </div>
                <div className="c4-meta__item">
                  <span className="text-label muted">{t('c4.strength.classesLabel')}</span>
                  <span className="c4-meta__val">{analysis.classesUsed}</span>
                </div>
                <div className="c4-meta__item">
                  <span className="text-label muted">{t('c4.strength.poolLabel')}</span>
                  <span className="c4-meta__val">{analysis.poolSize}</span>
                </div>
                <div className="c4-meta__item">
                  <span className="text-label muted">{t('c4.strength.entropyLabel')}</span>
                  <span className="c4-meta__val">{analysis.entropyBits.toFixed(1)} bits</span>
                </div>
              </div>
              <Status tone={analysis.strength === 'high' ? 'accent' : analysis.strength === 'medium' ? 'neutral' : 'muted'} icon={analysis.strength === 'high' ? 'check' : analysis.strength === 'medium' ? 'info' : 'alert'}>
                {t(`c4.strength.strength.${analysis.strength}`)}
              </Status>
              <span className="text-label muted">{t('c4.strength.entropyNote')}</span>
              <ul className="c2-list">
                {analysis.reasons.map((r) => (
                  <li key={r} className="c2-list__item">{t(`c4.strength.reasons.${r}`)}</li>
                ))}
              </ul>
            </div>
          ) : null}
          <span className="text-label muted" style={{ fontSize: 11 }}>{t('c4.strength.liveNote')}</span>
        </div>

        <div className="stack-3 c2-pane">
          <h3 className="text-section">{t('c4.strength.rankTitle')}</h3>
          <p className="muted">{t('c4.strength.rankLead')}</p>
          <div className="c4-rank" role="list" aria-label={t('c4.strength.rankPrompt')}>
            {sorted.map((id, i) => (
              <div key={id} className="c4-rank__item" role="listitem">
                <span className="c4-rank__pos">{i + 1}</span>
                <code className="c4-rank__val">{RANK_EXAMPLES[id]}</code>
                <span className="text-label muted">{t(`c4.strength.rankPosition`, { n: i + 1 })}</span>
                <div className="row" style={{ marginLeft: 'auto', gap: 2 }}>
                  <button type="button" className="iconbtn iconbtn--mini" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${RANK_EXAMPLES[id]} up`}><ArrowUp size={14} strokeWidth={1.75} /></button>
                  <button type="button" className="iconbtn iconbtn--mini" onClick={() => move(i, 1)} disabled={i === sorted.length - 1} aria-label={`Move ${RANK_EXAMPLES[id]} down`}><ArrowDown size={14} strokeWidth={1.75} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="row">
            <Button onClick={checkRank}>{t('c4.strength.checkRank')}</Button>
          </div>
          {rankChecked ? (
            <Status tone={state.rankCorrect === 4 ? 'accent' : 'neutral'} icon={state.rankCorrect === 4 ? 'check' : 'info'}>
              {state.rankCorrect === 4 ? t('c4.strength.rankCorrect') : t('c4.strength.rankOk')}
            </Status>
          ) : null}
        </div>

        {showContinue ? (
          <div className="row">
            <Button onClick={onComplete}>
              {t('c4.common.continue')}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
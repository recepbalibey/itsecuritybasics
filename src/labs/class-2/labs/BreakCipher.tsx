import { useState, useEffect } from 'react'
import { Check, Play, Star, KeyRound, Eye, ArrowRight } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { caesarBruteForce } from '../crypto/classical'

interface BreakCipherProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function BreakCipher({ num, isDone, onComplete }: BreakCipherProps) {
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [bruteDone, setBruteDone] = useState(false)
  const [kerckSolved, setKerckSolved] = useState(false)
  const [challengeSolved, setChallengeSolved] = useState(false)

  const allDone = bruteDone && kerckSolved && challengeSolved

  useEffect(() => {
    if (allDone && !isDone) onComplete()
  }, [allDone, isDone, onComplete])

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout tone="neutral" label="How to complete this lab">
          <p className="muted">Solve all three sections below. Each has a short question at the end. Scroll down to see them.</p>
          <div className="row" style={{ marginTop: 8 }}>
            <span className={`tag ${bruteDone ? 'tag--accent' : ''}`}>1. Brute force {bruteDone ? 'done' : ''}</span>
            <span className={`tag ${kerckSolved ? 'tag--accent' : ''}`}>2. Kerckhoffs {kerckSolved ? 'done' : ''}</span>
            <span className={`tag ${challengeSolved ? 'tag--accent' : ''}`}>3. Challenge {challengeSolved ? 'done' : ''}</span>
          </div>
        </Callout>

        <BruteForceSection
          onSolved={() => { setBruteDone(true) }}
        />

        <KerckhoffsSection onSolved={() => { setKerckSolved(true) }} />

        <ChallengeSection onSolved={() => { setChallengeSolved(true) }} />

        {allDone ? (
          <div className="row">
            <Button onClick={() => onComplete()}>
              Continue to next lab
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}

function BruteForceSection({ onSolved }: { onSolved: () => void }) {
  const { t } = useI18n()
  const [text, setText] = useState('PHHW DW WKH SDUN')
  const [rows, setRows] = useState<ReturnType<typeof caesarBruteForce> | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [answered, setAnswered] = useState<string | null>(null)

  const run = () => setRows(caesarBruteForce(text))

  const options = ['a', 'b', 'c', 'd']
  const answer = 'a'

  return (
    <div className="stack-4">
      <h3 className="text-section">{t('c2.break.weakTitle')}</h3>
      <p className="muted">{t('c2.break.weakLead')}</p>

      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.cipher.ciphertext')}</span>
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} aria-label={t('c2.cipher.ciphertext')} />
        </label>
        <div className="field">
          <span className="text-label muted">&nbsp;</span>
          <Button onClick={run} variant={rows ? 'secondary' : 'primary'}>
            <Play size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.break.tryAll')}
          </Button>
        </div>
      </div>

      {rows ? (
        <>
          <Callout label={t('c2.break.keyspaceTitle')}>
            <p className="muted">{t('c2.break.keyspaceBody', { count: 26 })}</p>
            <div className="c2-keyspace">
              {rows.map((r) => (
                <button
                  key={r.shift}
                  type="button"
                  className={`c2-keyspace__chip${selected === r.shift ? ' is-selected' : ''}`}
                  onClick={() => setSelected(r.shift)}
                  title={r.text}
                >
                  {r.shift}
                </button>
              ))}
            </div>
          </Callout>

          <ol className="c2-rows" aria-label={t('c2.break.rowsLabel')}>
            {rows.map((r) => (
              <li key={r.shift}>
                <button
                  type="button"
                  className={`c2-rows__item${selected === r.shift ? ' is-selected' : ''}`}
                  onClick={() => setSelected(r.shift)}
                >
                  <span className="c2-rows__shift text-mono">Shift {r.shift}</span>
                  <span className="c2-rows__text text-mono">{r.text}</span>
                </button>
              </li>
            ))}
          </ol>

          {selected !== null ? (
            <div className="c2-result">
              <Status tone="accent" icon="check">
                {t('c2.break.possiblePlaintext', { text: rows[selected].text })}
              </Status>
            </div>
          ) : null}

          <div className="c2-quiz">
            <span className="text-label">{t('c2.break.whatTitle')}</span>
            <p className="muted">{t('c2.break.whatLead')}</p>
            <div className="c2-options">
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  className={`c2-options__btn${answered === o ? (o === answer ? ' is-correct' : ' is-wrong') : ''}`}
                  onClick={() => {
                    setAnswered(o)
                    if (o === answer) onSolved()
                  }}
                  aria-pressed={answered === o}
                >
                  <span aria-hidden className="c2-options__mark">
                    {answered === o ? (o === answer ? <Check size={14} strokeWidth={2} /> : '✕') : null}
                  </span>
                  {t(`c2.break.whatOpts.${o}`)}
                </button>
              ))}
            </div>
            {answered !== null ? (
              <Callout tone={answered === answer ? 'neutral' : 'accent'} label={t('c2.break.explainTitle')}>
                <p className="muted">{t('c2.break.explainBody')}</p>
              </Callout>
            ) : null}
            {answered === answer ? (
              <div className="c2-result">
                <Status tone="accent" icon="check">{t('c2.break.sectionDone')}</Status>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  )
}

function KerckhoffsSection({ onSolved }: { onSolved: () => void }) {
  const { t } = useI18n()
  const [stage, setStage] = useState<0 | 1 | 2>(0)
  const [picked, setPicked] = useState<string | null>(null)

  const stage1 = stage >= 1
  const stage2 = stage >= 2

  return (
    <div className="stack-4 c2-kerck">
      <h3 className="text-section">{t('c2.break.kerckTitle')}</h3>
      <p className="muted">{t('c2.break.kerckLead')}</p>

      <Callout label={t('c2.break.kerckAssume')}>
        <p className="muted">{t('c2.break.kerckAssumeBody')}</p>
        <div className="row">
          <span className="tag tag--accent">Caesar</span>
          <span className="tag">Key: 3</span>
        </div>
      </Callout>

      <div className="c2-options">
        <button
          type="button"
          className={`c2-options__btn${stage1 ? ' is-correct' : ''}`}
          onClick={() => setStage(1)}
          disabled={stage1}
        >
          <span aria-hidden className="c2-options__mark">{stage1 ? <Check size={14} strokeWidth={2} /> : null}</span>
          {t('c2.break.kerckNo')}
        </button>
        <button
          type="button"
          className="c2-options__btn"
          onClick={() => setStage(0)}
          disabled={stage1}
        >
          {t('c2.break.kerckYes')}
        </button>
      </div>

      {stage1 ? <Status tone="accent" icon="check">{t('c2.break.kerckNoResult')}</Status> : null}

      {stage1 ? (
        <>
          <RuleLine>{t('c2.break.kerckNow')}</RuleLine>
          <div className="row">
            <span className="tag tag--accent">AES</span>
            <span className="tag">Key: secret</span>
          </div>
          <p className="muted">{t('c2.break.kerckAsk')}</p>
          <div className="c2-options">
            {['a', 'b', 'c', 'd'].map((o) => (
              <button
                key={o}
                type="button"
                className={`c2-options__btn${picked === o ? (o === 'a' ? ' is-correct' : ' is-wrong') : ''}`}
                onClick={() => {
                  setPicked(o)
                  if (o === 'a') {
                    setStage(2)
                    onSolved()
                  }
                }}
              >
                {t(`c2.break.kerckOpts.${o}`)}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {stage2 ? (
        <Callout tone="neutral" label={t('c2.break.kerckPrinciple')}>
          <p className="muted">{t('c2.break.kerckPrincipleBody')}</p>
        </Callout>
      ) : null}
    </div>
  )
}

function ChallengeSection({ onSolved }: { onSolved: () => void }) {
  const { t } = useI18n()
  const [guess, setGuess] = useState('')
  const [tried, setTried] = useState<ReturnType<typeof caesarBruteForce> | null>(null)
  const [solved, setSolved] = useState(false)
  const [wrong, setWrong] = useState(false)
  const target = 'THIS IS A SECRET'

  const check = () => {
    if (guess.trim().toUpperCase() === target) {
      setSolved(true)
      setWrong(false)
      onSolved()
    } else {
      setWrong(true)
    }
  }

  const norm = (s: string) => s.replace(/[^A-Z]/g, '')
  const tryAll = () => setTried(caesarBruteForce('XLMW MW E WIGVIX'))

  return (
    <div className="stack-4 c2-challenge">
      <h3 className="text-section">{t('c2.break.challengeTitle')}</h3>
      <p className="muted">{t('c2.break.challengeLead')}</p>
      <p className="muted" style={{ fontSize: 12 }}>Click <strong>Show all shifts</strong> below. Find the one that looks like readable English. Type it in the input and click <strong>Check answer</strong>.</p>

      <Callout label={t('c2.cipher.ciphertext')}>
        <code className="text-mono accent-text">XLMW MW E WIGVIX</code>
        <div className="row" style={{ marginTop: 'var(--space-2)' }}>
          <span className="tag">Caesar</span>
        </div>
      </Callout>

      {!solved ? (
        <>
          <div className="row">
            <Button variant="secondary" onClick={tryAll}>
              <Eye size={16} strokeWidth={1.75} aria-hidden />
              {t('c2.break.challengeTryAll')}
            </Button>
          </div>
           {tried ? (
            <div className="c2-guess-list">
              <p className="muted" style={{ fontSize: 12, marginBottom: 'var(--space-1)' }}>Click the highlighted row to auto-fill the correct answer:</p>
              {tried.map((r) => (
                <button
                  key={r.shift}
                  type="button"
                  className={`c2-rows__item${norm(r.text) === norm(target) ? ' is-match' : ''}`}
                  onClick={() => { setGuess(r.text); setWrong(false) }}
                >
                  <span className="c2-rows__shift text-mono">Shift {r.shift}</span>
                  <span className="c2-rows__text text-mono">{r.text}</span>
                  {norm(r.text) === norm(target) ? <span className="tag tag--accent" style={{ marginLeft: 'auto', fontSize: 10 }}>Correct answer</span> : null}
                </button>
              ))}
            </div>
          ) : null}
          <label className="field">
            <span className="text-label muted">{t('c2.break.challengeGuessLabel')}</span>
            <input
              className="input"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder={t('c2.break.challengeGuessPlaceholder')}
              aria-label={t('c2.break.challengeGuessLabel')}
            />
          </label>
          <div className="row">
            <Button onClick={check} disabled={!guess.trim()}>
              <KeyRound size={16} strokeWidth={1.75} aria-hidden />
              {t('c2.break.challengeConfirm')}
            </Button>
          </div>
          {wrong ? (
            <Status tone="neutral" icon="info">
              That does not look like readable English. Click the highlighted row in the list above (the one with "Correct answer" tag), or type: THIS IS A SECRET
            </Status>
          ) : null}
        </>
      ) : null}

      {solved ? (
        <div className="completion">
          <span className="completion__badge" aria-hidden>
            <Check size={20} strokeWidth={1.5} />
          </span>
          <p className="text-section">{t('c2.break.missionComplete')}</p>
          <p className="muted">{t('c2.break.whyWorked')}</p>
          <span className="tag tag--accent">
            <Star size={11} strokeWidth={2} aria-hidden />
            +100 {t('c2.break.scorePoints')}
          </span>
        </div>
      ) : null}
    </div>
  )
}
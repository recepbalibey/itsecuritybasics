import { useState } from 'react'
import { ArrowRight, Link2 } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { EXPLORER_CERT, ISSUERS, ROOTS, TRUSTED_ROOTS } from '../data'

interface ChainBuildProps {
  num: number
  isDone: boolean
  onComplete: () => void
  onChain: (ok: boolean, root: string) => void
}

const POOL = [
  'Example Intermediate CA',
  'University Intermediate CA',
  'Old Intermediate CA',
  'Wrong Intermediate CA',
  'Global Trust Root',
  'University Root CA',
  'Unknown Root CA',
]

export function ChainBuild({ num, isDone, onComplete, onChain }: ChainBuildProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [path, setPath] = useState<string[]>([EXPLORER_CERT.subjectCN])
  const [wrong, setWrong] = useState(false)
  const [done, setDone] = useState(false)
  const [untrusted, setUntrusted] = useState(false)

  const tip = path[path.length - 1]

  const pick = (cn: string) => {
    if (done) return
    // First step: go from leaf to its issuer
    const next = tip === EXPLORER_CERT.subjectCN
      ? EXPLORER_CERT.issuerCN
      : ISSUERS[tip]
    if (cn !== next) {
      setWrong(true)
      return
    }
    setWrong(false)
    const newPath = [...path, cn]
    setPath(newPath)
    if (ROOTS.includes(cn)) {
      const trusted = TRUSTED_ROOTS.includes(cn)
      setUntrusted(!trusted)
      setDone(true)
      onChain(trusted, cn)
    }
  }

  const reset = () => {
    setPath([EXPLORER_CERT.subjectCN])
    setWrong(false)
    setDone(false)
    setUntrusted(false)
  }

  const hintNext = tip === EXPLORER_CERT.subjectCN
    ? EXPLORER_CERT.issuerCN
    : ISSUERS[tip]
  const showHint = hintNext !== undefined && !done

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.chain.question')}>
          <p className="muted">{t('c3.chain.lead')}</p>
        </Callout>

        <Callout tone="neutral" label="How to build the chain">
          <p className="muted">Start from the leaf certificate (<code>example.com</code>). Click the CA that issued it. Then click the CA that issued that CA. Continue until you reach a root.</p>
          <p className="muted" style={{ marginTop: 4 }}>Each certificate points to its issuer. Pick the issuer for the current step.</p>
        </Callout>

        <div className="c3-chain">
          <span className="text-label">{t('c3.chain.stepsLabel')}</span>
          <div className="c3-chain__rail">
            {path.map((cn, i) => {
              const isLeaf = i === 0
              const isRoot = i === path.length - 1 && ROOTS.includes(cn)
              return (
                <div key={`${cn}-${i}`} className="c3-chain__node-wrap">
                  {i > 0 ? <span aria-hidden className="c3-chain__link" /> : null}
                  <span className={`c3-chain__node${isLeaf ? ' is-leaf' : ''}${isRoot ? ' is-root' : ''}`}>
                    <code>{cn}</code>
                  </span>
                  <span className="text-label muted">
                    {isLeaf ? t('c3.chain.nodeLeaf') : isRoot ? t('c3.chain.nodeRoot') : ''}
                  </span>
                </div>
              )
            })}
          </div>
          {showHint ? (
            <RuleLine>
              Currently at: <code>{tip}</code>. Its issuer is: <code>{hintNext}</code>, click it below.
            </RuleLine>
          ) : null}
        </div>

        {!done ? (
          <div className="stack-3">
            <span className="text-label">{t('c3.chain.answerLabel')}</span>
            <p className="muted">
              {t('c3.chain.targetBody')} <code>{tip}</code>
            </p>
            <div className="c3-pool">
              {POOL.map((cn) => (
                <button
                  key={cn}
                  type="button"
                  className="c3-pool__item"
                  onClick={() => pick(cn)}
                  aria-pressed={path.includes(cn)}
                >
                  <code>{cn}</code>
                </button>
              ))}
            </div>
            <p className="muted">{t('c3.chain.selectHint')}</p>
            {wrong ? (
              <Status tone="blocked" icon="alert">
                {t('c3.chain.wrongPick')}
              </Status>
            ) : null}
          </div>
        ) : null}

{done ? (
          <div className="stack-3">
            {untrusted ? (
              <Status tone="blocked" icon="alert">
                {t('c3.breakchain.correct')}, {t('c3.chain.trustBody')}
              </Status>
            ) : (
              <Status tone="accent" icon="check">
                Chain complete. Click Continue below to proceed.
              </Status>
            )}
            <p className="muted">{t('c3.chain.doneBody')}</p>
            <RuleLine>{t('c3.chain.trustLabel')} , {t('c3.chain.trustBody')}</RuleLine>
          </div>
        ) : null}

        {done ? (
          <Callout tone="neutral" label={t('c3.chain.pointLabel')}>
            <p className="muted">{t('c3.chain.pointBody')}</p>
          </Callout>
        ) : null}

        <div className="row">
          {done ? (
            <>
              <Button variant="secondary" onClick={reset}>
                <Link2 size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.common.reset')}
              </Button>
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </LabFrame>
  )
}
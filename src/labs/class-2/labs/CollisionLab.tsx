import { useState } from 'react'
import { ArrowRight, Search, FlaskConical } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { findToyCollision, toyHash, type ToyCollisionPair } from '../crypto/toy'

interface CollisionLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function CollisionLab({ num, isDone, onComplete }: CollisionLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]

  const [a, setA] = useState('HELLO')
  const [b, setB] = useState('WORLD')
  const [pair, setPair] = useState<ToyCollisionPair | null>(null)
  const [manual, setManual] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [found, setFound] = useState(false)

  const completeOnce = () => {
    if (found && !isDone) onComplete()
  }

  const hashA = toyHash(a)
  const hashB = toyHash(b)

  const compare = () => {
    setManual(hashA === hashB)
  }

  const search = () => {
    setBusy(true)
    // Yield to the UI so the loading state paints before the search.
    window.setTimeout(() => {
      try {
        setPair(findToyCollision('MSG'))
        setFound(true)
        completeOnce()
      } catch {
        /* no collision found within bounds */
      } finally {
        setBusy(false)
      }
    }, 30)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c2.coll.idea')}>
          <p className="muted">{t('c2.coll.ideaBody')}</p>
        </Callout>

        <div className="c2-panel">
          <span className="text-label muted">{t('c2.coll.toyTitle')}</span>
          <pre className="c2-tech">{t('c2.coll.toyRange')}</pre>
        </div>

        <div className="grid-2">
          <label className="field">
            <span className="text-label muted">{t('c2.coll.msgA')}</span>
            <input className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label={t('c2.coll.msgA')} />
          </label>
          <label className="field">
            <span className="text-label muted">{t('c2.coll.msgB')}</span>
            <input className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label={t('c2.coll.msgB')} />
          </label>
        </div>

        <div className="c2-math">
          <div className="c2-math__row"><span className="text-label muted">{t('c2.coll.hashOf')} {a}</span><code className="c2-math__val">{hashA}</code></div>
          <div className="c2-math__row"><span className="text-label muted">{t('c2.coll.hashOf')} {b}</span><code className="c2-math__val">{hashB}</code></div>
        </div>

        <div className="row">
          <Button variant="secondary" onClick={compare} disabled={!a || !b}>
            {t('c2.coll.compareBtn')}
          </Button>
          <Button onClick={search} loading={busy}>
            <Search size={16} strokeWidth={1.75} aria-hidden />
            {t('c2.coll.findBtn')}
          </Button>
        </div>

        {manual !== null ? (
          <Status tone={manual ? 'accent' : 'neutral'} icon={manual ? 'check' : 'info'}>
            {manual ? t('c2.coll.collided') : t('c2.coll.notCollided')}
          </Status>
        ) : null}

        {pair ? (
          <div className="c2-result">
            <Status tone="accent" icon="check">
              {t('c2.coll.found')}
            </Status>
            <div className="c2-math">
              <div className="c2-math__row"><span className="text-label muted">{t('c2.coll.msgA')}</span><code className="c2-math__val">{pair.a} → {pair.hash}</code></div>
              <div className="c2-math__row"><span className="text-label muted">{t('c2.coll.msgB')}</span><code className="c2-math__val">{pair.b} → {pair.hash}</code></div>
            </div>
            <Callout tone="neutral" label={t('c2.coll.whyEasy')}>
              <p className="muted">{t('c2.coll.whyEasyBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={completeOnce}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}

        <div className="c2-compare">
          <div className="c2-compare__row">
            <span className="c2-compare__name">{t('c2.coll.toyBits')}</span>
            <span className="c2-compare__what text-mono">8 bits · 2⁸ = 256</span>
          </div>
          <div className="c2-compare__row">
            <span className="c2-compare__name">SHA-256</span>
            <span className="c2-compare__what text-mono">256 bits · 2²⁵⁶</span>
          </div>
        </div>

        <RuleLine>
          <FlaskConical size={14} strokeWidth={1.75} aria-hidden style={{ verticalAlign: '-2px' }} />
          {' '}{t('c2.coll.educational')}
        </RuleLine>
      </div>
    </LabFrame>
  )
}
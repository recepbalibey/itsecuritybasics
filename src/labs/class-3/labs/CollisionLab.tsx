import { useState } from 'react'
import { ArrowRight, Puzzle, Search } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass3Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { findToyCollision, toyHash8 } from '../logic/hash'
import { SimBadge } from '../components/LabFrame'

interface CollisionProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function CollisionLab({ num, isDone, onComplete }: CollisionProps) {
  const { t } = useI18n()
  const { labs } = useClass3Copy()
  const lab = labs[num - 1]

  const [a, setA] = useState('PAY 100')
  const [b, setB] = useState('PAY 010')
  const [ha, setHa] = useState<null | string>(null)
  const [hb, setHb] = useState<null | string>(null)
  const [found, setFound] = useState<null | { a: string; b: string; hash: string }>(null)

  const collide = ha !== null && hb !== null && ha === hb
  const claimed = collide && a !== b
  const done = claimed || found !== null

  const compare = () => {
    setHa(toyHash8(a))
    setHb(toyHash8(b))
  }

  const autoFind = () => {
    const c = findToyCollision('PAY')
    setFound(c)
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        <Callout label={t('c3.collision.question')}>
          <p className="muted">{t('c3.collision.lead')}</p>
        </Callout>

        <div className="stack-3 c2-pane">
          <div className="grid-2">
            <label className="field">
              <span className="text-label muted">{t('c3.collision.firstLabel')}</span>
              <input className="input" value={a} onChange={(e) => setA(e.target.value)} aria-label={t('c3.collision.firstLabel')} />
            </label>
            <label className="field">
              <span className="text-label muted">{t('c3.collision.secondLabel')}</span>
              <input className="input" value={b} onChange={(e) => setB(e.target.value)} aria-label={t('c3.collision.secondLabel')} />
            </label>
          </div>
          <div className="row">
            <Button onClick={compare}>
              <Puzzle size={16} strokeWidth={1.75} aria-hidden />
              {t('c3.collision.compareBtn')}
            </Button>
          </div>

          {ha !== null && hb !== null ? (
            <div className="c3-math">
              <div className="c3-math__row">
                <span className="text-label muted">TOY(A)</span>
                <code className="c3-math__val">{ha}</code>
              </div>
              <div className="c3-math__row">
                <span className="text-label muted">TOY(B)</span>
                <code className="c3-math__val">{hb}</code>
              </div>
            </div>
          ) : null}

          {ha !== null && hb !== null ? (
            <Status tone={collide ? 'blocked' : 'neutral'} icon={collide ? 'alert' : 'info'}>
              {collide
                ? t('c3.collision.collide', { a, b, hash: ha })
                : t('c3.collision.noCollide', { a: ha, b: hb })}
            </Status>
          ) : null}

          <div className="c3-panel">
            <span className="text-label">{t('c3.collision.findBtn')}</span>
            <p className="muted">{t('c3.collision.toyNote')}</p>
            <div className="row">
              <Button variant="secondary" onClick={autoFind}>
                <Search size={16} strokeWidth={1.75} aria-hidden />
                {t('c3.collision.findBtn')}
              </Button>
            </div>
            <div className="row">
              <SimBadge />
            </div>
          </div>
        </div>

        {found ? (
          <div className="c3-math c3-panel">
            <div className="c3-math__row">
              <span className="text-label muted">{t('c3.collision.firstLabel')}</span>
              <code className="c3-math__val">&quot;{found.a}&quot;</code>
            </div>
            <div className="c3-math__row">
              <span className="text-label muted">{t('c3.collision.secondLabel')}</span>
              <code className="c3-math__val">&quot;{found.b}&quot;</code>
            </div>
            <div className="c3-math__row">
              <span className="text-label muted">TOY hash</span>
              <code className="c3-math__val">{found.hash}</code>
            </div>
            <RuleLine>{t('c3.collision.foundNote')}</RuleLine>
          </div>
        ) : null}

        {done ? (
          <div className="stack-3">
            <Callout tone="neutral" label={t('c3.collision.pointLabel')}>
              <p className="muted">{t('c3.collision.pointBody')}</p>
            </Callout>
            <div className="row">
              <Button onClick={onComplete}>
                {t('common.continue')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </LabFrame>
  )
}
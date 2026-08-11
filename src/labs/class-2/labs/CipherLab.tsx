import { useMemo, useState } from 'react'
import { ArrowRight, KeyRound, Lock, Unlock } from 'lucide-react'
import { LabFrame, Callout, RuleLine } from '../components/LabFrame'
import { CryptoValue } from '../components/CryptoValue'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass2Copy } from '../copy'
import { useI18n } from '../../../i18n'
import {
  ALPHABET,
  QWERTY,
  buildGrid,
  caesarApply,
  cellPositions,
  substitutionApply,
  transposeApply,
} from '../crypto/classical'

interface CipherLabProps {
  num: number
  isDone: boolean
  onComplete: () => void
}

type Mode = 'caesar' | 'substitution' | 'transposition'

export function CipherLab({ num, isDone, onComplete }: CipherLabProps) {
  const { t } = useI18n()
  const { labs } = useClass2Copy()
  const lab = labs[num - 1]
  const [mode, setMode] = useState<Mode>('caesar')
  const [complete, setComplete] = useState(isDone)

  const finish = () => {
    if (!complete) {
      setComplete(true)
      onComplete()
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="c2-modes" role="tablist" aria-label={t('c2.cipher.modesLabel')}>
        {(['caesar', 'substitution', 'transposition'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`c2-modes__btn${mode === m ? ' is-active' : ''}`}
            onClick={() => setMode(m)}
          >
            {t(`c2.cipher.modes.${m}`)}
          </button>
        ))}
      </div>

      {mode === 'caesar' ? <CaesarSection onFirstRoundTrip={finish} /> : null}
      {mode === 'substitution' ? <SubstitutionSection /> : null}
      {mode === 'transposition' ? <TranspositionSection /> : null}
    </LabFrame>
  )
}

function CaesarSection({ onFirstRoundTrip }: { onFirstRoundTrip: () => void }) {
  const { t } = useI18n()
  const [plain, setPlain] = useState('MEET AT THE LIBRARY')
  const [shift, setShift] = useState(3)
  const [cipher, setCipher] = useState<string | null>(null)
  const [back, setBack] = useState<string | null>(null)
  const [encrypted, setEncrypted] = useState(false)
  const [decrypted, setDecrypted] = useState(false)

  const mapping = useMemo(() => {
    if (!cipher) return []
    const src = plain.toUpperCase().replace(/[^A-Z]/g, '').split('')
    const dst = cipher.replace(/[^A-Z]/g, '').split('')
    return src.map((from, i) => ({ from, to: dst[i] ?? '', i }))
  }, [plain, cipher])

  const runEncrypt = () => {
    const c = caesarApply(plain, shift)
    setCipher(c)
    setBack(null)
    setEncrypted(true)
  }

  const runDecrypt = () => {
    if (!cipher) return
    setBack(caesarApply(cipher, -shift))
    if (!decrypted) {
      setDecrypted(true)
      onFirstRoundTrip()
    }
  }

  return (
    <div className="stack-4 c2-pane">
      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.cipher.plaintextLabel')}</span>
          <input
            className="input"
            value={plain}
            onChange={(e) => setPlain(e.target.value)}
            aria-label={t('c2.cipher.plaintextLabel')}
          />
        </label>

        <div className="field">
          <span className="text-label muted">{t('c2.cipher.cipherLabel')}</span>
          <div className="row">
            <button
              type="button"
              className={`c2-chip${shift === 0 ? ' is-active' : ''}`}
              onClick={() => setShift(0)}
              aria-pressed={shift === 0}
            >
              Caesar
            </button>
            <span className="text-mono faint">{t('c2.cipher.shiftKey', { shift })}</span>
            <div className="c2-stepper">
              <button type="button" className="iconbtn" onClick={() => setShift((s) => Math.max(0, s - 1))} aria-label={t('c2.cipher.shiftDown')}>
                −
              </button>
              <input
                className="input input--num"
                type="number"
                min={0}
                max={25}
                value={shift}
                onChange={(e) => setShift(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
                aria-label={t('c2.cipher.shiftLabel')}
              />
              <button type="button" className="iconbtn" onClick={() => setShift((s) => Math.min(25, s + 1))} aria-label={t('c2.cipher.shiftUp')}>
                +
              </button>
            </div>
          </div>
        </div>
      </div>

      <Callout label={t('c2.cipher.keyIdea')}>
        <p className="muted">{t('c2.cipher.keyIdeaBody', { shift })}</p>
      </Callout>

      <div className="row">
        <Button onClick={runEncrypt} success={encrypted}>
          <Lock size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.cipher.encryptBtn')}
        </Button>
        <Button variant="secondary" onClick={runDecrypt} disabled={!cipher} success={decrypted}>
          <Unlock size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.cipher.decryptBtn')}
        </Button>
      </div>

      {cipher ? <CryptoValue label={t('c2.cipher.ciphertext')} value={cipher} /> : null}

      {cipher ? (
        <div className="c2-panel">
          <span className="text-label muted">{t('c2.cipher.transformLabel')}</span>
          <div className="c2-map">
            {mapping.map((m, i) => (
              <div key={i} className="c2-map__pair" style={{ animationDelay: `${Math.min(i * 40, 900)}ms` }}>
                <span className="c2-map__from">{m.from}</span>
                <span aria-hidden className="c2-map__arrow">↓</span>
                <span className="c2-map__to">{m.to}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {back ? (
        <div className="c2-result">
          <Status tone="accent" icon="check">
            {t('c2.cipher.decryptOk')}
          </Status>
          <RuleLine>{t('c2.cipher.ruleCiphertext', { back })}</RuleLine>
        </div>
      ) : null}

      {encrypted && !decrypted ? (
        <RuleLine>{t('c2.cipher.hintDecrypt')}</RuleLine>
      ) : null}
      {encrypted && decrypted ? (
        <Callout tone="neutral" label={t('c2.cipher.roundTripLabel')}>
          <p className="muted">{t('c2.cipher.roundTripBody')}</p>
        </Callout>
      ) : null}

      {encrypted && decrypted ? (
        <div className="row">
          <Button onClick={onFirstRoundTrip}>
            {t('common.continue')}
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function SubstitutionSection() {
  const { t } = useI18n()
  const [plain, setPlain] = useState('HELLO')
  const [cipher, setCipher] = useState<string | null>(null)
  const [back, setBack] = useState<string | null>(null)

  return (
    <div className="stack-4 c2-pane">
      <Callout label={t('c2.cipher.subLabel')}>
        <p className="muted">{t('c2.cipher.subBody')}</p>
      </Callout>

      <div className="c2-alphabet">
        <div className="c2-alphabet__row">
          {ALPHABET.split('').map((ch) => (
            <span key={ch} className="c2-alphabet__cell c2-alphabet__cell--plain">{ch}</span>
          ))}
        </div>
        <div className="c2-alphabet__row">
          {QWERTY.split('').map((ch) => (
            <span key={ch} className="c2-alphabet__cell c2-alphabet__cell--cipher">{ch}</span>
          ))}
        </div>
      </div>
      <RuleLine>{t('c2.cipher.alphabetNote')}</RuleLine>

      <label className="field">
        <span className="text-label muted">{t('c2.cipher.plaintextLabel')}</span>
        <input className="input" value={plain} onChange={(e) => setPlain(e.target.value)} aria-label={t('c2.cipher.plaintextLabel')} />
      </label>

      <div className="row">
        <Button onClick={() => setCipher(substitutionApply(plain, QWERTY, 'encrypt'))}>
          <Lock size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.cipher.encryptBtn')}
        </Button>
        <Button variant="secondary" disabled={!cipher} onClick={() => setBack(substitutionApply(cipher ?? '', QWERTY, 'decrypt'))}>
          <Unlock size={16} strokeWidth={1.75} aria-hidden />
          {t('c2.cipher.decryptBtn')}
        </Button>
      </div>

      {cipher ? <CryptoValue label={t('c2.cipher.ciphertext')} value={cipher} /> : null}
      {back ? (
        <div className="c2-result">
          <Status tone="accent" icon="check">
            {t('c2.cipher.decryptOk')}
          </Status>
          <RuleLine>{t('c2.cipher.rulePlaintext', { back })}</RuleLine>
        </div>
      ) : null}
    </div>
  )
}

function TranspositionSection() {
  const { t } = useI18n()
  const [plain, setPlain] = useState('ATTACKATDAWN')
  const [width, setWidth] = useState(4)
  const [enc, setEnc] = useState<string | null>(null)
  const [showMap, setShowMap] = useState(false)

  const grid = buildGrid(plain, width)
  const encGrid = enc ? buildGrid(enc, width) : []

  const positions = useMemo(() => cellPositions(plain, width), [plain, width])

  return (
    <div className="stack-4 c2-pane">
      <Callout label={t('c2.cipher.transLabel')}>
        <p className="muted">{t('c2.cipher.transBody')}</p>
      </Callout>

      <div className="grid-2">
        <label className="field">
          <span className="text-label muted">{t('c2.cipher.plaintextLabel')}</span>
          <input className="input" value={plain} onChange={(e) => setPlain(e.target.value)} aria-label={t('c2.cipher.plaintextLabel')} />
        </label>
        <div className="field">
          <span className="text-label muted">{t('c2.cipher.widthLabel')}</span>
          <div className="c2-stepper">
            <button type="button" className="iconbtn" onClick={() => setWidth((w) => Math.max(2, w - 1))} aria-label={t('c2.cipher.widthDown')}>
              −
            </button>
            <span className="text-mono" style={{ minWidth: 24, textAlign: 'center' }}>{width}</span>
            <button type="button" className="iconbtn" onClick={() => setWidth((w) => Math.min(8, w + 1))} aria-label={t('c2.cipher.widthUp')}>
              +
            </button>
          </div>
        </div>
      </div>

      <div className="c2-grid" role="grid" aria-label={t('c2.cipher.gridLabel')}>
        {grid.map((row, r) => (
          <div key={r} className="c2-grid__row" role="row">
            {row.map((ch, c) => (
              <span key={c} className={`c2-grid__cell${ch ? '' : ' is-empty'}`} role="gridcell">
                {ch || '·'}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="row">
        <Button onClick={() => setEnc(transposeApply(plain, width, 'encrypt'))}>
          {t('c2.cipher.transEncryptBtn')}
        </Button>
        <Button variant="secondary" disabled={!enc} onClick={() => setShowMap((s) => !s)}>
          <KeyRound size={16} strokeWidth={1.75} aria-hidden />
          {showMap ? t('c2.cipher.hideMap') : t('c2.cipher.showMap')}
        </Button>
      </div>

      {enc ? <CryptoValue label={t('c2.cipher.ciphertext')} value={enc} /> : null}

      {showMap && enc ? (
        <div className="stack-3">
          <div className="c2-panel">
            <span className="text-label muted">{t('c2.cipher.gridBefore')}</span>
            <div className="c2-grid c2-grid--mapped" role="grid" aria-label={t('c2.cipher.gridBefore')}>
              {grid.map((row, r) => (
                <div key={r} className="c2-grid__row" role="row">
                  {row.map((ch, c) => (
                    <span key={c} className="c2-grid__cell" role="gridcell">{ch || '·'}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="c2-panel">
            <span className="text-label muted">{t('c2.cipher.gridAfter')}</span>
            <div className="c2-grid c2-grid--mapped" role="grid" aria-label={t('c2.cipher.gridAfter')}>
              {encGrid.map((row, r) => (
                <div key={r} className="c2-grid__row" role="row">
                  {row.map((ch, c) => {
                    const matched = positions.some((p) => p.row === r && p.col === c && grid[p.row][p.col] === ch && ch !== '')
                    return (
                      <span key={c} className={`c2-grid__cell${matched ? ' is-match' : ''}`} role="gridcell">
                        {ch || '·'}
                      </span>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <Callout tone="neutral" label={t('c2.cipher.transPoint')}>
            <p className="muted">{t('c2.cipher.transPointBody')}</p>
          </Callout>
        </div>
      ) : null}
    </div>
  )
}
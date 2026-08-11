import { useState } from 'react'
import { ArrowRight, Award } from 'lucide-react'
import { LabFrame, Callout } from '../components/LabFrame'
import { Button } from '../../../design-system/Button'
import { Status } from '../../../design-system/Status'
import { useClass8Copy } from '../copy'
import { useI18n } from '../../../i18n'
import { CERTS, CERT_MYTHS } from '../data'

interface Props {
  num: number
  isDone: boolean
  onComplete: () => void
}

export function CertificationMap({ num, isDone, onComplete }: Props) {
  const { t } = useI18n()
  const { labs } = useClass8Copy()
  const lab = labs[num - 1]

  const [phase, setPhase] = useState<'table' | 'myths'>('table')
  const [mythIdx, setMythIdx] = useState(0)
  const [mythAnswered, setMythAnswered] = useState<Record<number, boolean>>({})
  const [mythsDone, setMythsDone] = useState(false)

  const handleMythAnswer = (answer: boolean) => {
    setMythAnswered((prev) => ({ ...prev, [mythIdx]: answer }))
  }

  const handleMythNext = () => {
    const next = mythIdx + 1
    if (next >= CERT_MYTHS.length) {
      setMythsDone(true)
    } else {
      setMythIdx(next)
    }
  }

  return (
    <LabFrame kicker={lab.kicker} title={lab.title} guidance={lab.guidance} completed={isDone}>
      <div className="stack-5">
        {phase === 'table' ? (
          <>
            <Callout label={t('c8.certs.lead')}>
              <p className="muted">{t('c8.certs.desc')}</p>
            </Callout>

            <div className="c8-skill-matrix">
              <table className="c8-skill-matrix__table">
                <thead>
                  <tr>
                    <th>{t('c8.certs.nameCol')}</th>
                    <th>{t('c8.certs.audienceCol')}</th>
                    <th>{t('c8.certs.focusCol')}</th>
                    <th>{t('c8.certs.relevanceCol')}</th>
                    <th>{t('c8.certs.experienceCol')}</th>
                  </tr>
                </thead>
                <tbody>
                  {CERTS.map((cert) => (
                    <tr key={cert.id}>
                      <td>
                        <strong>{cert.name}</strong>
                        <br />
                        <span className="muted">{cert.note}</span>
                      </td>
                      <td>{cert.audience}</td>
                      <td>{cert.focus}</td>
                      <td>
                        {cert.relevance.length > 0
                          ? cert.relevance.join(', ')
                          : t('c8.certs.broadRelevance')}
                      </td>
                      <td>{cert.experience}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="row">
              <Button onClick={() => setPhase('myths')}>
                {t('c8.certs.mythsBtn')}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </Button>
            </div>
          </>
        ) : (
          <>
            <Callout label={t('c8.certs.mythsTitle')}>
              <p className="muted">{t('c8.certs.mythsLead')}</p>
            </Callout>

            {!mythsDone ? (
              <>
                <div className="row">
                  <span className="text-label">
                    {t('c8.certs.mythLabel')} {mythIdx + 1}/{CERT_MYTHS.length}
                  </span>
                </div>

                <div className="c2-panel">
                  <Award size={16} strokeWidth={1.5} aria-hidden />
                  <span className="text-label">
                    {CERT_MYTHS[mythIdx].statement}
                  </span>

                  {mythAnswered[mythIdx] === undefined ? (
                    <div
                      className="row"
                      style={{ gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}
                    >
                      <Button onClick={() => handleMythAnswer(true)}>
                        {t('c8.certs.trueBtn')}
                      </Button>
                      <Button onClick={() => handleMythAnswer(false)}>
                        {t('c8.certs.falseBtn')}
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div style={{ marginTop: 'var(--space-2)' }}>
                        <Status
                          tone={
                            mythAnswered[mythIdx] === CERT_MYTHS[mythIdx].reality
                              ? 'accent'
                              : 'neutral'
                          }
                          icon={
                            mythAnswered[mythIdx] === CERT_MYTHS[mythIdx].reality
                              ? 'check'
                              : 'info'
                          }
                        >
                          {CERT_MYTHS[mythIdx].explanation}
                        </Status>
                      </div>
                      <div className="row" style={{ marginTop: 'var(--space-3)' }}>
                        <Button onClick={handleMythNext}>
                          {mythIdx + 1 < CERT_MYTHS.length
                            ? t('c8.certs.nextMyth')
                            : t('c8.certs.finishMyths')}
                          <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <Status tone="accent" icon="check">
                {t('c8.certs.mythsDone')}
              </Status>
            )}

            {mythsDone ? (
              <div className="row">
                <Button onClick={onComplete}>
                  {t('c8.common.continue')}
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </LabFrame>
  )
}

import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import {
  C2_LABS,
  DEBRIEF_ITEMS,
  DECISION_SCENARIOS,
  INCIDENT_FINDINGS,
} from './data'
import type { PrimitiveId } from './data'

export function useClass2Copy() {
  const { t } = useI18n()

  return useMemo(() => {
    const labs = C2_LABS.map((lab, i) => {
      const prefix = `c2.labs.${lab.key}`
      return {
        num: i + 1,
        key: lab.key,
        milestone: lab.milestone,
        title: t(`${prefix}.title`),
        kicker: t('c2.labKicker', { num: String(i + 1).padStart(2, '0') }),
        short: t(`${prefix}.short`),
        guidance: t(`${prefix}.guidance`),
      }
    })

    const decisions = DECISION_SCENARIOS.map((s) => {
      const prefix = `c2.decisions.s${s.id}`
      return {
        id: s.id,
        correct: s.correct,
        keys: s.keys,
        scenario: t(`${prefix}.scenario`),
        options: s.keys.map((k) => t(`c2.decisions.options.${k}`)),
        why: s.keys.map((k) => t(`c2.decisions.why.${k}`)),
      }
    })

    const findings = INCIDENT_FINDINGS.map((f) => {
      const prefix = `c2.incident.f${f.id}`
      return {
        id: f.id,
        problem: t(`${prefix}.problem`),
        answers: [
          { id: 'a1', label: t('c2.incident.answers.a1') },
          { id: 'a2', label: t('c2.incident.answers.a2') },
          { id: 'a3', label: t('c2.incident.answers.a3') },
          { id: 'a4', label: t('c2.incident.answers.a4') },
        ],
        answerId: f.answerKey,
      }
    })

    const primitives: Record<PrimitiveId, string> = Object.fromEntries(
      DEBRIEF_ITEMS.map((p) => [p, t(`c2.debrief.items.${p}`)]),
    ) as Record<PrimitiveId, string>

    const primitiveLabels: Record<PrimitiveId, string> = Object.fromEntries(
      DEBRIEF_ITEMS.map((p) => [p, t(`c2.debrief.labels.${p}`)]),
    ) as Record<PrimitiveId, string>

    return {
      labs,
      decisions,
      findings,
      primitives,
      primitiveLabels,
    }
  }, [t])
}
import { useMemo } from 'react'
import { useI18n } from '../../i18n'
import {
  ASSETS,
  CONTROLS,
  CONTROL_IDS,
  EMPLOYEES,
  KILL_STAGE_IDS,
  OBJECTIVES,
  PLACEMENT_IDS,
  QUIZ,
} from './data'
import type {
  Asset,
  AssetDetail,
  KillStageMeta,
  ObjectiveMeta,
  QuizQuestion,
  SecurityControl,
} from './types'

export function useLabCopy() {
  const { t } = useI18n()

  return useMemo(() => {
    const stages: KillStageMeta[] = KILL_STAGE_IDS.map((id) => ({
      id,
      label: t(`labData.stages.${id}.label`),
      blurb: t(`labData.stages.${id}.blurb`),
    }))

    const objectives: ObjectiveMeta[] = OBJECTIVES.map((o) => ({
      ...o,
      label: t(`labData.objectives.${o.id}.label`),
      detail: t(`labData.objectives.${o.id}.detail`),
      impact: t(`labData.objectives.${o.id}.impact`),
    }))

    const assets: Asset[] = ASSETS.map((a) => {
      const prefix = `labData.assets.${a.id}`
      const details: AssetDetail[] = []
      if (a.id === 'db') {
        details.push({ label: t(`${prefix}.dlContains`), value: t(`${prefix}.vContains`) })
        details.push({ label: t(`${prefix}.dlImportance`), value: t('statusLabels.highImportance') })
        details.push({ label: t(`${prefix}.dlWhy`), value: t(`${prefix}.vWhy`) })
      } else if (a.id === 'app') {
        details.push({ label: t(`${prefix}.dlHandles`), value: t(`${prefix}.vHandles`) })
        details.push({ label: t(`${prefix}.dlAccess`), value: t(`${prefix}.vAccess`) })
      } else if (a.id === 'web') {
        details.push({ label: t(`${prefix}.dlReachable`), value: t(`${prefix}.vReachable`) })
        details.push({ label: t(`${prefix}.dlContains`), value: t(`${prefix}.vContains`) })
        details.push({ label: t(`${prefix}.dlWhy`), value: t(`${prefix}.vWhy`) })
      } else if (a.id === 'email') {
        details.push({ label: t(`${prefix}.dlAccounts`), value: t(`${prefix}.vAccounts`) })
        details.push({ label: t(`${prefix}.dlRisk`), value: t(`${prefix}.vRisk`) })
      } else if (a.id === 'laptop') {
        details.push({ label: t(`${prefix}.dlUser`), value: t(`${prefix}.vUser`) })
        details.push({ label: t(`${prefix}.dlSoftware`), value: t(`${prefix}.vSoftware`) })
      } else if (a.id === 'admin') {
        details.push({ label: t(`${prefix}.dlUser`), value: t(`${prefix}.vUser`) })
        details.push({ label: t(`${prefix}.dlAccess`), value: t(`${prefix}.vAccess`) })
      } else if (a.id === 'backup') {
        details.push({ label: t(`${prefix}.dlRecovery`), value: t(`${prefix}.vRecovery`) })
        details.push({ label: t(`${prefix}.dlCurrently`), value: t(`${prefix}.vCurrently`) })
      }
      return {
        id: a.id,
        importance: a.importance,
        cia: a.cia,
        name: t(`${prefix}.name`),
        type: t(`${prefix}.type`),
        description: t(`${prefix}.description`),
        details,
      }
    })

    const employees = EMPLOYEES.map((e, i) => ({
      ...e,
      role: t(`labData.employees.${['finance', 'development', 'itOperations'][i] ?? ''}`),
    }))

    const controls: SecurityControl[] = CONTROLS.map((c) => ({
      ...c,
      name: t(`labData.controls.${c.id}.name`),
      what: t(`labData.controls.${c.id}.what`),
      stops: t(`labData.controls.${c.id}.stops`),
      limitation: t(`labData.controls.${c.id}.limitation`),
    }))

    const controlNames: Record<string, string> = Object.fromEntries(
      CONTROL_IDS.map((id) => [id, t(`labData.controls.${id}.name`)]),
    )

    const placements: Record<string, string> = Object.fromEntries(
      PLACEMENT_IDS.map((id) => [id, t(`labData.placements.${id}`)]),
    )

    const quiz: QuizQuestion[] = QUIZ.map((q) => {
      const prefix = `labData.quiz.q${q.id}`
      return {
        id: q.id,
        answer: q.answer,
        scenario: t(`${prefix}.scenario`),
        question: t(`${prefix}.question`),
        options: [0, 1, 2, 3].map((i) => t(`${prefix}.options.${i}`)),
        why: t(`${prefix}.why`),
      }
    })

    return {
      stages,
      stagesById: Object.fromEntries(stages.map((s) => [s.id, s])),
      objectives,
      objectiveById: Object.fromEntries(objectives.map((o) => [o.id, o])),
      assets,
      assetById: Object.fromEntries(assets.map((a) => [a.id, a])),
      employees,
      controls,
      controlById: Object.fromEntries(controls.map((c) => [c.id, c])),
      controlNames,
      placements,
      quiz,
    }
  }, [t])
}
/* Class 5 , Defense evaluation engine */

export interface DefenseControl {
  id: string
  category: 'early' | 'mid' | 'late'
}

export const DEFENSE_CONTROLS: DefenseControl[] = [
  { id: 'email-filtering', category: 'early' },
  { id: 'awareness', category: 'early' },
  { id: 'mfa', category: 'early' },
  { id: 'web-filtering', category: 'early' },
  { id: 'endpoint-protection', category: 'mid' },
  { id: 'app-allowlist', category: 'mid' },
  { id: 'least-privilege', category: 'mid' },
  { id: 'edr', category: 'mid' },
  { id: 'network-segmentation', category: 'late' },
  { id: 'backup', category: 'late' },
  { id: 'dlp', category: 'late' },
  { id: 'incident-response', category: 'late' },
]

export const DEFENSE_RECOMMENDED = ['awareness', 'mfa', 'edr'] as const

export interface DefenseEvaluation {
  selections: string[]
  coverage: { early: number; mid: number; late: number }
  score: number
  maxScore: number
}

export function evaluateDefense(selected: string[]): DefenseEvaluation {
  const early = selected.filter((id) => DEFENSE_CONTROLS.find((d) => d.id === id)?.category === 'early').length
  const mid = selected.filter((id) => DEFENSE_CONTROLS.find((d) => d.id === id)?.category === 'mid').length
  const late = selected.filter((id) => DEFENSE_CONTROLS.find((d) => d.id === id)?.category === 'late').length

  let score = 0
  if (early >= 1) score += 4
  if (early >= 2) score += 3
  if (mid >= 1) score += 4
  if (mid >= 2) score += 3
  if (late >= 1) score += 3
  if (late >= 2) score += 3
  score = Math.min(20, score)

  return { selections: selected, coverage: { early, mid, late }, score, maxScore: 20 }
}

export interface IrQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export function checkIrChoice(question: IrQuestion, chosen: number): { correct: boolean; explanation: string } {
  return {
    correct: chosen === question.correctIndex,
    explanation: chosen === question.correctIndex
      ? question.explanation
      : `Not quite. ${question.explanation}`,
  }
}

export function defenseLayerScore(layersSelected: string[], allLayers: string[]): number {
  return Math.ceil((layersSelected.length / allLayers.length) * 15)
}
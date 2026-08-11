import type { RoleId } from '../data'
import type { AssessmentResult } from '../types'
import { ASSESSMENT_QUESTIONS } from '../data'

export function computeAssessment(answers: Record<string, string>): AssessmentResult {
  const scores: Partial<Record<RoleId, number>> = {}
  for (const q of ASSESSMENT_QUESTIONS) {
    const answerId = answers[q.id]
    if (!answerId) continue
    const option = q.options.find((o) => o.id === answerId)
    if (!option) continue
    for (const [role, pts] of Object.entries(option.scores)) {
      scores[role as RoleId] = (scores[role as RoleId] || 0) + pts
    }
  }
  const sorted = (Object.entries(scores) as [RoleId, number][]).sort((a, b) => b[1] - a[1])
  return {
    answers,
    scores,
    top1: sorted[0]?.[0] ?? null,
    top2: sorted[1]?.[0] ?? null,
    top3: sorted[2]?.[0] ?? null,
  }
}
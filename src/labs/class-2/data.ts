import type { MilestoneId } from './types'

export interface C2LabDef {
  key: string
  milestone: MilestoneId | null
}

export const C2_LABS: C2LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'cipher', milestone: 'cipher-encrypted' },
  { key: 'break', milestone: 'cipher-broken' },
  { key: 'symmetric', milestone: 'aes-understood' },
  { key: 'keyexchange', milestone: 'key-exchange-understood' },
  { key: 'keys', milestone: 'keys-understood' },
  { key: 'hybrid', milestone: 'hybrid-understood' },
  { key: 'hash', milestone: 'hash-understood' },
  { key: 'collision', milestone: 'collision-found' },
  { key: 'macsig', milestone: 'signature-verified' },
  { key: 'challenge', milestone: 'challenge-solved' },
  { key: 'debrief', milestone: 'debrief-done' },
]

export interface DecisionScenarioDef {
  id: number
  correct: number
  keys: string[]
}

export const DECISION_SCENARIOS: DecisionScenarioDef[] = [
  { id: 1, correct: 0, keys: ['aes', 'rsa', 'sha', 'sig'] },
  { id: 2, correct: 1, keys: ['hash', 'aes', 'rsa', 'caesar'] },
  { id: 3, correct: 3, keys: ['aes', 'hmac', 'sha', 'sig'] },
  { id: 4, correct: 0, keys: ['hmac', 'sig', 'aes', 'sha'] },
  { id: 5, correct: 3, keys: ['aes', 'sha', 'caesar', 'dh'] },
]

export interface IncidentFindingDef {
  id: number
  problemKey: string
  answerKey: string
}

export const INCIDENT_FINDINGS: IncidentFindingDef[] = [
  { id: 1, problemKey: 'k1', answerKey: 'a1' },
  { id: 2, problemKey: 'k2', answerKey: 'a2' },
  { id: 3, problemKey: 'k3', answerKey: 'a3' },
  { id: 4, problemKey: 'k4', answerKey: 'a4' },
]

export type PrimitiveId = 'symmetric' | 'asymmetric' | 'hash' | 'hmac' | 'signature' | 'keyagreement'

export const DEBRIEF_ITEMS: PrimitiveId[] = [
  'symmetric',
  'asymmetric',
  'hash',
  'hmac',
  'signature',
  'keyagreement',
]
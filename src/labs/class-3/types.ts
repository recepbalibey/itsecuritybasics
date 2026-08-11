export type MilestoneId =
  | 'key-distribution-understood'
  | 'certificate-explored'
  | 'chain-built'
  | 'chain-broken'
  | 'validation-mastered'
  | 'revocation-understood'
  | 'hash-observed'
  | 'integrity-understood'
  | 'collision-understood'
  | 'investigation-complete'

export const TOTAL_LABS = 11

export interface Lab3Meta {
  id: number
  key: string
}

export interface Lab3State {
  step: number
  unlocked: number
  completed: number[]
  milestones: MilestoneId[]
  isFocus: boolean
  complete: boolean
  // Outcome counters , fed by actual student interaction (shown on the
  // completion screen; never invented numbers).
  verdictsCorrect: number
  verdictsTotal: number
  checksPassed: number
  checksTotal: number
  chainsBuilt: number
  chainsAttempted: number
  hashesDone: number
  finalCorrect: number
  finalTotal: number
}

export type Lab3Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'SET_VERDICT'; correct: number; total: number }
  | { type: 'ADD_CHECKS'; passed: number; total: number }
  | { type: 'ADD_CHAIN'; ok: boolean }
  | { type: 'ADD_HASH' }
  | { type: 'SET_FINAL'; correct: number; total: number }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
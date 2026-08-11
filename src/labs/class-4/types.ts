export type MilestoneId =
  | 'strength-understood'
  | 'attack-understood'
  | 'storage-understood'
  | 'salt-understood'
  | 'mfa-understood'
  | 'authz-understood'
  | 'access-understood'
  | 'blast-limited'

export const TOTAL_LABS = 9

export interface Lab4Meta {
  id: number
  key: string
}

export interface Lab4State {
  step: number
  unlocked: number
  completed: number[]
  milestones: MilestoneId[]
  isFocus: boolean
  complete: boolean
  // Outcome counters , fed by actual student interaction (shown on the
  // completion screen; never invented numbers).
  pwAnalyzed: number
  rankCorrect: number
  rankTotal: number
  attackSims: number
  exposures: number
  managerUnique: number
  managerReuse: number
  mfaDecisionsCorrect: number
  mfaDecisionsTotal: number
  accessCorrect: number
  accessTotal: number
  pathsBlocked: number
  finalProtected: number
  finalTotal: number
  finalScore: number
  finalMax: number
  finalApproved: boolean
}

export type Lab4Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'ADD_ANALYZE' }
  | { type: 'SET_RANK'; correct: number; total: number }
  | { type: 'ADD_ATTACK' }
  | { type: 'SET_EXPOSURE'; count: number }
  | { type: 'SET_MANAGER'; unique: number; reuse: number }
  | { type: 'ADD_MFA'; ok: boolean }
  | { type: 'ADD_ACCESS'; ok: boolean }
  | { type: 'SET_FINAL'; blocked: number; protected: number; total: number; score: number; max: number; approved: boolean }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
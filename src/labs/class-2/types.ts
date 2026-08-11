export type MilestoneId =
  | 'cipher-encrypted'
  | 'cipher-broken'
  | 'aes-understood'
  | 'key-exchange-understood'
  | 'keys-understood'
  | 'hybrid-understood'
  | 'hash-understood'
  | 'collision-found'
  | 'signature-verified'
  | 'challenge-solved'
  | 'debrief-done'

export const TOTAL_LABS = 12

export interface LabMeta {
  id: number
  key: string
}

export interface Lab2State {
  step: number
  unlocked: number
  completed: number[]
  milestones: MilestoneId[]
  challengeCorrect: number
  challengeTotal: number
  decisionCorrect: number
  isFocus: boolean
  complete: boolean
}

export type Lab2Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'SET_CHALLENGE'; correct: number; total: number }
  | { type: 'SET_DECISION'; correct: number }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
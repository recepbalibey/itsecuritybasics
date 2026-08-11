export type MilestoneId =
  | 'se-found'
  | 'se-classified'
  | 'malware-classified'
  | 'behavior-analyzed'
  | 'chain-reconstructed'
  | 'defenses-placed'
  | 'response-correct'
  | 'investigation-complete'

export const TOTAL_LABS = 9

export interface Lab5State {
  step: number
  unlocked: number
  completed: number[]
  milestones: MilestoneId[]
  isFocus: boolean
  complete: boolean
  seIndicators: number
  seClassifiedCorrect: number
  seClassifiedTotal: number
  malwareCorrect: number
  malwareTotal: number
  behaviorCorrect: number
  behaviorTotal: number
  chainCorrect: number
  chainTotal: number
  defenseScore: number
  defenseMax: number
  responseCorrect: number
  responseTotal: number
  reflectionDone: boolean
}

export type Lab5Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'SET_INDICATORS'; count: number }
  | { type: 'ADD_SE_CLASSIFY'; ok: boolean }
  | { type: 'ADD_MALWARE'; ok: boolean }
  | { type: 'ADD_BEHAVIOR'; ok: boolean }
  | { type: 'SET_CHAIN'; correct: number; total: number }
  | { type: 'SET_DEFENSE'; score: number; max: number }
  | { type: 'ADD_RESPONSE'; ok: boolean }
  | { type: 'SET_REFLECTION'; done: boolean }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
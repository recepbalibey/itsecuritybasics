export type MilestoneId =
  | 'packets-understood'
  | 'rules-configured'
  | 'ordering-mastered'
  | 'stateful-understood'
  | 'dmz-designed'
  | 'ids-understood'
  | 'incident-analyzed'
  | 'challenge-passed'
  | 'defense-planned'
  | 'investigation-complete'

export const TOTAL_LABS = 11

export interface Lab6State {
  step: number
  unlocked: number
  completed: number[]
  milestones: MilestoneId[]
  isFocus: boolean
  complete: boolean
  packetsCorrect: number
  packetsTotal: number
  rulesCorrect: number
  rulesTotal: number
  orderingCorrect: number
  orderingTotal: number
  statefulCorrect: number
  statefulTotal: number
  dmzCorrect: number
  dmzTotal: number
  idsCorrect: number
  idsTotal: number
  incidentCorrect: number
  incidentTotal: number
  challengeScore: number
  challengeMax: number
  defenseScore: number
  defenseMax: number
}

export type Lab6Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'ADD_PACKET'; ok: boolean }
  | { type: 'ADD_RULE'; ok: boolean }
  | { type: 'ADD_ORDER'; ok: boolean }
  | { type: 'ADD_STATEFUL'; ok: boolean }
  | { type: 'ADD_DMZ'; ok: boolean }
  | { type: 'ADD_IDS'; ok: boolean }
  | { type: 'ADD_INCIDENT'; ok: boolean }
  | { type: 'SET_CHALLENGE'; score: number; max: number }
  | { type: 'SET_DEFENSE'; score: number; max: number }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
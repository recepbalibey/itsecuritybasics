import type { RoleId } from './data'

export type MilestoneId = 'radar-explored' | 'roles-explored' | 'workday-understood' | 'skills-mapped' | 'challenges-solved' | 'paths-understood' | 'certs-reviewed' | 'fit-assessed' | 'career-complete'
export const TOTAL_LABS = 9

export interface AssessmentResult { answers: Record<string, string>; scores: Partial<Record<RoleId, number>>; top1: RoleId | null; top2: RoleId | null; top3: RoleId | null }

export interface Lab8State {
  step: number; unlocked: number; completed: number[]; milestones: MilestoneId[]; isFocus: boolean; complete: boolean
  exploredRoles: RoleId[]; challengeCorrect: number; challengeTotal: number
  assessment: AssessmentResult | null; reflectionChoice: string
}

export type Lab8Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'ADD_ROLE'; role: RoleId }
  | { type: 'ADD_CHALLENGE'; ok: boolean }
  | { type: 'SET_ASSESSMENT'; result: AssessmentResult }
  | { type: 'SET_REFLECTION'; choice: string }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
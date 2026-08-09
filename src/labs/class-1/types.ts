export type CIAKey = 'confidentiality' | 'integrity' | 'availability'

export type CIALevel = 'HIGH' | 'MEDIUM' | 'LOW'

export type CIAStatus = 'COMPROMISED' | 'AT RISK' | 'PROTECTED' | 'UNCHANGED' | 'RECOVERED'

export type KillStageId =
  | 'recon'
  | 'weaponization'
  | 'delivery'
  | 'exploitation'
  | 'installation'
  | 'c2'
  | 'actions'

export interface KillStageMeta {
  id: KillStageId
  label: string
  blurb: string
}

export type ObjectiveId = 'steal' | 'modify' | 'ransomware' | 'disrupt'

export interface ObjectiveMeta {
  id: ObjectiveId
  label: string
  detail: string
  primaryCia: CIAKey
  impact: string
}

export interface AssetDetail {
  label: string
  value: string
}

export interface Asset {
  id: string
  name: string
  type: string
  importance: 'HIGH' | 'MEDIUM' | 'LOW'
  description: string
  cia: Record<CIAKey, CIALevel>
  details: AssetDetail[]
}

export type ControlId =
  | 'mfa'
  | 'email'
  | 'awareness'
  | 'patch'
  | 'edr'
  | 'firewall'
  | 'segmentation'
  | 'least'
  | 'logging'
  | 'backups'

export type PlacementId =
  | 'internet'
  | 'email'
  | 'employee'
  | 'network'
  | 'server'
  | 'database'

export interface SecurityControl {
  id: ControlId
  name: string
  cost: number
  what: string
  stops: string
  limitation: string
  placement: PlacementId
}

export interface PhishChoice {
  sender: 'itsupport' | 'external'
  subject: 'urgent' | 'calm'
  attachment: 'invoice' | 'none'
}

export interface QuizQuestion {
  id: number
  scenario: string
  question: string
  options: string[]
  answer: number
  why: string
}

export type PersistenceId = 'startup' | 'account' | 'scheduled'

export interface RearmChoice {
  recon: string[]
  phish: PhishChoice
  exploit: boolean
  persistence: PersistenceId
  objective: ObjectiveId
}

export type Outcome = 'blocked' | 'passed' | 'not-attempted'

export interface StageResult {
  stage: KillStageId
  outcome: Outcome
  note: string
  cause?: ControlId
}

export interface EventLine {
  time: string
  level: 'info' | 'warn' | 'alert' | 'ok'
  message: string
}

export interface AttackRun {
  stages: StageResult[]
  stoppedAt: KillStageId | null
  passedCount: number
  objectiveExecuted: boolean
  confidentiality: CIAStatus
  integrity: CIAStatus
  availability: CIAStatus
  recoveryReady: boolean
  events: EventLine[]
}

export interface DefensePlan {
  enabled: ControlId[]
  totalCost: number
}

export interface LabState {
  step: number
  phase: 'attacker' | 'defender'
  attackerPath: RearmChoice
  defense: DefensePlan
  afterRun: AttackRun | null
  quiz: Record<number, number>
  complete: boolean
  initialActivated: boolean
  isFocus: boolean
}
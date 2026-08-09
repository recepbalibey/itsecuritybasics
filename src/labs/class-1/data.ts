import type {
  Asset,
  CIAKey,
  ControlId,
  KillStageId,
  ObjectiveId,
  PlacementId,
  SecurityControl,
} from './types'

export const KILL_STAGE_IDS: KillStageId[] = [
  'recon',
  'weaponization',
  'delivery',
  'exploitation',
  'installation',
  'c2',
  'actions',
]

export const OBJECTIVES: { id: ObjectiveId; primaryCia: CIAKey }[] = [
  { id: 'steal', primaryCia: 'confidentiality' },
  { id: 'modify', primaryCia: 'integrity' },
  { id: 'ransomware', primaryCia: 'availability' },
  { id: 'disrupt', primaryCia: 'availability' },
]

export const ASSETS: Pick<Asset, 'id' | 'importance' | 'cia'>[] = [
  { id: 'db', importance: 'HIGH', cia: { confidentiality: 'HIGH', integrity: 'HIGH', availability: 'MEDIUM' } },
  { id: 'app', importance: 'MEDIUM', cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' } },
  { id: 'web', importance: 'MEDIUM', cia: { confidentiality: 'LOW', integrity: 'MEDIUM', availability: 'HIGH' } },
  { id: 'email', importance: 'MEDIUM', cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' } },
  { id: 'laptop', importance: 'MEDIUM', cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' } },
  { id: 'admin', importance: 'HIGH', cia: { confidentiality: 'HIGH', integrity: 'HIGH', availability: 'MEDIUM' } },
  { id: 'backup', importance: 'MEDIUM', cia: { confidentiality: 'MEDIUM', integrity: 'HIGH', availability: 'HIGH' } },
]

export const EMPLOYEES: { name: string; email: string }[] = [
  { name: 'Alice Novak', email: 'alice@novatech.example' },
  { name: 'Bob Keller', email: 'bob@novatech.example' },
  { name: 'Carol Weiss', email: 'carol@novatech.example' },
]

export const SECURITY_BUDGET = 100

export const CONTROLS: Pick<SecurityControl, 'id' | 'cost' | 'placement'>[] = [
  { id: 'mfa', cost: 15, placement: 'employee' },
  { id: 'email', cost: 20, placement: 'email' },
  { id: 'awareness', cost: 15, placement: 'employee' },
  { id: 'patch', cost: 20, placement: 'employee' },
  { id: 'edr', cost: 25, placement: 'employee' },
  { id: 'firewall', cost: 20, placement: 'network' },
  { id: 'segmentation', cost: 25, placement: 'network' },
  { id: 'least', cost: 10, placement: 'database' },
  { id: 'logging', cost: 15, placement: 'network' },
  { id: 'backups', cost: 20, placement: 'database' },
]

export const CONTROL_MAP: Record<ControlId, { id: ControlId; cost: number; placement: PlacementId }> =
  Object.fromEntries(CONTROLS.map((c) => [c.id, c])) as Record<
    ControlId,
    { id: ControlId; cost: number; placement: PlacementId }
  >

export const CONTROL_IDS = CONTROLS.map((c) => c.id)

export const PLACEMENT_IDS: PlacementId[] = [
  'internet',
  'email',
  'employee',
  'network',
  'server',
  'database',
]

export interface QuizSequence {
  id: number
  answer: number
}

export const QUIZ: QuizSequence[] = [
  { id: 1, answer: 0 },
  { id: 2, answer: 1 },
  { id: 3, answer: 0 },
  { id: 4, answer: 0 },
]

export const TIMELINE_BASE = '10:0'
import type {
  AttackRun,
  ControlId,
  EventLine,
  KillStageId,
  ObjectiveId,
  PhishChoice,
  StageResult,
} from './types'

/* Phishing realism: how convincing is the crafted message? */
export const PHISH_SENDERS = [
  { id: 'itsupport', address: 'it-support@novatech.example', factor: 1 },
  { id: 'external', address: 'notice@security-update.net', factor: 0 },
] as const

export const PHISH_SUBJECTS = [
  { id: 'calm', textKey: 'steps.phish.subjects.calm', factor: 1 },
  { id: 'urgent', textKey: 'steps.phish.subjects.urgent', factor: 0 },
] as const

export const PHISH_ATTACHMENTS = [
  { id: 'invoice', textKey: 'steps.phish.attachments.invoice', factor: 1 },
  { id: 'none', textKey: 'steps.phish.attachments.none', factor: 0 },
] as const

export function phishRealism(p: PhishChoice): number {
  const sender = PHISH_SENDERS.find((s) => s.id === p.sender)
  const subject = PHISH_SUBJECTS.find((s) => s.id === p.subject)
  const attach = PHISH_ATTACHMENTS.find((s) => s.id === p.attachment)
  return (sender?.factor ?? 0) + (subject?.factor ?? 0) + (attach?.factor ?? 0)
}

export const PHISH_SUCCESS_REALISM = 2

export function objectiveStatuses(o: ObjectiveId): {
  confidentiality: AttackRun['confidentiality']
  integrity: AttackRun['integrity']
  availability: AttackRun['availability']
} {
  switch (o) {
    case 'steal':
      return { confidentiality: 'COMPROMISED', integrity: 'UNCHANGED', availability: 'UNCHANGED' }
    case 'modify':
      return { confidentiality: 'UNCHANGED', integrity: 'COMPROMISED', availability: 'UNCHANGED' }
    case 'ransomware':
      return { confidentiality: 'AT RISK', integrity: 'AT RISK', availability: 'COMPROMISED' }
    case 'disrupt':
      return { confidentiality: 'UNCHANGED', integrity: 'UNCHANGED', availability: 'COMPROMISED' }
  }
}

function makeTime(minutes: number): string {
  const t0 = 10 * 60 + 2
  const total = t0 + minutes
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function runAttack(
  enabled: ControlId[],
  objective: ObjectiveId,
): AttackRun {
  const S = new Set(enabled)
  const events: EventLine[] = []
  const stages: StageResult[] = []
  let minute = 0

  function pushStage(
    stage: StageResult['stage'],
    outcome: StageResult['outcome'],
    noteKey: string,
    cause?: ControlId,
  ) {
    stages.push({ stage, outcome, note: noteKey, cause })
    events.push(makeEvent(minute, outcome === 'blocked' ? 'alert' : outcome === 'passed' ? 'warn' : 'info', noteKey))
    minute += 2
  }

  function makeEvent(m: number, level: EventLine['level'], messageKey: string): EventLine {
    return { time: makeTime(m), level, message: messageKey }
  }

  /* Reconnaissance */
  pushStage('recon', 'passed', 'engine.reconPassed')
  pushStage('weaponization', 'passed', 'engine.weaponizationPrepared')

  /* Delivery */
  let delivered = true
  if (S.has('email')) {
    pushStage('delivery', 'blocked', 'engine.deliveryGateway', 'email')
    delivered = false
  } else if (S.has('awareness')) {
    pushStage('delivery', 'blocked', 'engine.deliveryAwareness', 'awareness')
    delivered = false
  } else {
    pushStage('delivery', 'passed', 'engine.deliveryReached')
  }

  /* Exploitation */
  if (delivered) {
    if (S.has('mfa')) {
      pushStage('exploitation', 'blocked', 'engine.exploitMfa', 'mfa')
    } else if (S.has('patch')) {
      pushStage('exploitation', 'blocked', 'engine.exploitPatch', 'patch')
    } else if (S.has('edr')) {
      pushStage('exploitation', 'blocked', 'engine.exploitEdr', 'edr')
    } else {
      pushStage('exploitation', 'passed', 'engine.exploitPassed')
    }
  } else {
    pushStage('exploitation', 'not-attempted', '')
  }

  const exploitPassed = stages.find((s) => s.stage === 'exploitation')?.outcome === 'passed'

  /* Installation / persistence */
  if (exploitPassed) {
    if (S.has('edr')) {
      pushStage('installation', 'blocked', 'engine.installEdr', 'edr')
    } else {
      pushStage('installation', 'passed', 'engine.installPassed')
    }
  } else {
    pushStage('installation', 'not-attempted', '')
  }

  const installPassed = stages.find((s) => s.stage === 'installation')?.outcome === 'passed'

  /* Command and control */
  if (installPassed) {
    if (S.has('firewall')) {
      pushStage('c2', 'blocked', 'engine.c2Firewall', 'firewall')
    } else {
      pushStage('c2', 'passed', 'engine.c2Passed')
    }
  } else {
    pushStage('c2', 'not-attempted', '')
  }

  const c2Passed = stages.find((s) => s.stage === 'c2')?.outcome === 'passed'

  /* Actions on objectives */
  let objectiveExecuted = false
  if (c2Passed) {
    if ((objective === 'steal' || objective === 'modify') && (S.has('segmentation') || S.has('least'))) {
      const segmentation = S.has('segmentation')
      const key = objective === 'steal'
        ? segmentation ? 'engine.actionsSegSteal' : 'engine.actionsLeastSteal'
        : segmentation ? 'engine.actionsSegModify' : 'engine.actionsLeastModify'
      pushStage('actions', 'blocked', key, segmentation ? 'segmentation' : 'least')
    } else if (objective === 'disrupt' && S.has('firewall')) {
      pushStage('actions', 'blocked', 'engine.actionsFirewallDisrupt', 'firewall')
    } else {
      pushStage('actions', 'passed', OBJECTIVE_NOTE[objective])
      objectiveExecuted = true
    }
  } else {
    pushStage('actions', 'not-attempted', '')
  }

  const objectiveBlocker = stages.find((s) => s.stage === 'actions')
  const objectiveBlocked = objectiveBlocker?.outcome === 'blocked'

  const base = objectiveStatuses(objective)
  const recoveryReady = S.has('backups')

  let confidentiality = base.confidentiality
  let integrity = base.integrity
  let availability = base.availability

  if (objectiveBlocked) {
    confidentiality = 'PROTECTED'
    integrity = 'PROTECTED'
    availability = 'PROTECTED'
  }

  if (objective === 'ransomware' && objectiveExecuted && recoveryReady) {
    availability = 'RECOVERED'
  }

  if (objective === 'disrupt' && objectiveExecuted && S.has('firewall')) {
    availability = 'PROTECTED'
    objectiveExecuted = false
  }

  if (objective === 'steal' && objectiveExecuted) confidentiality = 'COMPROMISED'
  if (objective === 'modify' && objectiveExecuted) integrity = 'COMPROMISED'
  if (objective === 'ransomware' && objectiveExecuted) availability = 'COMPROMISED'
  if (objective === 'disrupt' && objectiveExecuted) availability = 'COMPROMISED'

  const firstBlocked = stages.find((s) => s.outcome === 'blocked')
  const passedCount = stages.filter((s) => s.outcome === 'passed').length

  if (S.has('logging')) {
    events.unshift(makeEvent(0, 'info', 'engine.monitoringActive'))
  }

  return {
    stages,
    stoppedAt: firstBlocked?.stage ?? null,
    passedCount,
    objectiveExecuted,
    confidentiality,
    integrity,
    availability,
    recoveryReady,
    events,
  }
}

const OBJECTIVE_NOTE: Record<ObjectiveId, string> = {
  steal: 'engine.objectiveSteal',
  modify: 'engine.objectiveModify',
  ransomware: 'engine.objectiveRansomware',
  disrupt: 'engine.objectiveDisrupt',
}

export interface ScoredRun {
  run: AttackRun
  score: number
  why: CauseRow[]
}

export interface CauseRow {
  stage: KillStageId | 'recovery'
  detailKey: string
  control?: ControlId
}

export function scoreRun(run: AttackRun): ScoredRun {
  const residual: Record<string, number> = {
    recon: 2,
    weaponization: 2,
    delivery: 8,
    exploitation: 10,
    installation: 12,
    c2: 12,
    actions: 14,
  }

  let score = 100
  const why: CauseRow[] = []
  const stages = run.stages

  for (const s of stages) {
    if (s.outcome === 'passed') {
      score -= residual[s.stage]
      if (s.stage !== 'recon' && s.stage !== 'weaponization') {
        why.push({ stage: s.stage, detailKey: shortStageKey(s.stage) })
      }
    } else if (s.outcome === 'blocked') {
      why.push({ stage: s.stage, detailKey: s.cause ? 'engine.short.stoppedBy' : shortStageKey(s.stage), control: s.cause })
    }
  }

  if (run.confidentiality === 'COMPROMISED') score -= 20
  if (run.integrity === 'COMPROMISED') score -= 20
  if (run.availability === 'COMPROMISED') {
    score -= 20
  } else if (run.availability === 'RECOVERED') {
    score -= 8
  }

  if (run.recoveryReady) {
    why.push({ stage: 'recovery', detailKey: 'engine.short.backupsReady' })
  }

  return { run, score: Math.max(0, Math.min(100, score)), why }
}

function shortStageKey(id: KillStageId): string {
  switch (id) {
    case 'delivery':
      return 'engine.short.delivery'
    case 'exploitation':
      return 'engine.short.exploitation'
    case 'installation':
      return 'engine.short.installation'
    case 'c2':
      return 'engine.short.c2'
    case 'actions':
      return 'engine.short.actions'
    default:
      return 'engine.short.fallback'
  }
}

export function noDefenseRun(objective: ObjectiveId): AttackRun {
  const byStage: Record<string, string> = {
    recon: 'engine.reconPassed',
    weaponization: 'engine.weaponizationPrepared',
    delivery: 'engine.deliveryReached',
    exploitation: 'engine.exploitPassed',
    installation: 'engine.installPassed',
    c2: 'engine.c2Passed',
    actions: OBJECTIVE_NOTE[objective],
  }
  const stages: StageResult[] = ['recon', 'weaponization', 'delivery', 'exploitation', 'installation', 'c2', 'actions'].map(
    (stage) => ({
      stage: stage as StageResult['stage'],
      outcome: 'passed' as const,
      note: byStage[stage],
    }),
  )
  const statuses = objectiveStatuses(objective)
  return {
    stages,
    stoppedAt: null,
    passedCount: 7,
    objectiveExecuted: true,
    confidentiality: statuses.confidentiality,
    integrity: statuses.integrity,
    availability: statuses.availability,
    recoveryReady: false,
    events: [],
  }
}

export function stoppedAtKey(run: AttackRun): string {
  const keys: Record<string, string> = {
    recon: 'engine.stoppedAt.recon',
    weaponization: 'engine.stoppedAt.weaponization',
    delivery: 'engine.stoppedAt.delivery',
    exploitation: 'engine.stoppedAt.exploitation',
    installation: 'engine.stoppedAt.installation',
    c2: 'engine.stoppedAt.c2',
    actions: 'engine.stoppedAt.actions',
  }
  return run.stoppedAt ? keys[run.stoppedAt] : 'engine.stoppedAt.never'
}
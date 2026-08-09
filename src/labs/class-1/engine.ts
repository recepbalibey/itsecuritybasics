import { CONTROL_MAP } from './data'
import type {
  AttackRun,
  ControlId,
  EventLine,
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
  { id: 'calm', text: 'Account verification required', factor: 1 },
  { id: 'urgent', text: 'URGENT: your access will be locked', factor: 0 },
] as const

export const PHISH_ATTACHMENTS = [
  { id: 'invoice', text: 'Attach invoice (PDF)', factor: 1 },
  { id: 'none', text: 'No attachment', factor: 0 },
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
    note: string,
    cause?: ControlId,
  ) {
    stages.push({ stage, outcome, note, cause })
    events.push(makeEvent(minute, outcome === 'blocked' ? 'alert' : outcome === 'passed' ? 'warn' : 'info', note))
    minute += 2
  }

  function makeEvent(m: number, level: EventLine['level'], message: string): EventLine {
    return { time: makeTime(m), level, message }
  }

  /* Reconnaissance */
  pushStage('recon', 'passed', 'Passive reconnaissance collected public information.')
  pushStage('weaponization', 'passed', 'A targeted phishing message was prepared.')

  /* Delivery */
  let delivered = true
  if (S.has('email')) {
    pushStage(
      'delivery',
      'blocked',
      'The email gateway filtered the phishing message before it reached Alice.',
      'email',
    )
    delivered = false
  } else if (S.has('awareness')) {
    pushStage('delivery', 'blocked', 'Alice recognised the phish and reported it to IT.', 'awareness')
    delivered = false
  } else {
    pushStage('delivery', 'passed', 'The phishing email reached Alice. She opened it.')
  }

  /* Exploitation */
  if (delivered) {
    if (S.has('mfa')) {
      pushStage(
        'exploitation',
        'blocked',
        'Alice\u2019s stolen password was not enough. MFA demanded a second factor.',
        'mfa',
      )
    } else if (S.has('patch')) {
      pushStage(
        'exploitation',
        'blocked',
        'The outdated application was patched. The known vulnerability is gone.',
        'patch',
      )
    } else if (S.has('edr')) {
      pushStage(
        'exploitation',
        'blocked',
        'The malicious process was detected and quarantined during execution.',
        'edr',
      )
    } else {
      pushStage('exploitation', 'passed', 'Stolen credentials accepted. Initial access obtained.')
    }
  } else {
    pushStage('exploitation', 'not-attempted', '')
  }

  const exploitPassed = stages.find((s) => s.stage === 'exploitation')?.outcome === 'passed'

  /* Installation / persistence */
  if (exploitPassed) {
    if (S.has('edr')) {
      pushStage(
        'installation',
        'blocked',
        'EDR detected and removed the persistence mechanism.',
        'edr',
      )
    } else {
      pushStage('installation', 'passed', 'Persistence active: the attacker can return.')
    }
  } else {
    pushStage('installation', 'not-attempted', '')
  }

  const installPassed = stages.find((s) => s.stage === 'installation')?.outcome === 'passed'

  /* Command and control */
  if (installPassed) {
    if (S.has('firewall')) {
      pushStage(
        'c2',
        'blocked',
        'The firewall dropped the suspicious outbound command channel.',
        'firewall',
      )
    } else {
      pushStage('c2', 'passed', 'The compromised laptop reached the command server.')
    }
  } else {
    pushStage('c2', 'not-attempted', '')
  }

  const c2Passed = stages.find((s) => s.stage === 'c2')?.outcome === 'passed'

  /* Actions on objectives */
  let objectiveExecuted = false
  if (c2Passed) {
    if ((objective === 'steal' || objective === 'modify') && (S.has('segmentation') || S.has('least'))) {
      pushStage(
        'actions',
        'blocked',
        objective === 'steal'
          ? S.has('segmentation')
            ? 'Network segmentation kept the employee network away from the database.'
            : 'Least privilege meant the compromised account could not reach the database.'
          : S.has('segmentation')
            ? 'Network segmentation blocked the route to the application and database.'
            : 'The compromised account lacked write access to customer records.',
        S.has('segmentation') ? 'segmentation' : 'least',
      )
    } else if (objective === 'disrupt' && S.has('firewall')) {
      pushStage(
        'actions',
        'blocked',
        'The firewall absorbed the traffic aimed at the web server.',
        'firewall',
      )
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
    events.unshift(makeEvent(0, 'info', 'Monitoring is active. Events are being collected.'))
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
  steal: 'Customer data copied and stolen.',
  modify: 'Customer records modified inside the application.',
  ransomware: 'Ransomware encrypted NovaTech\u2019s files.',
  disrupt: 'The public website went offline.',
}

export interface ScoredRun {
  run: AttackRun
  score: number
  why: CauseRow[]
}

export interface CauseRow {
  stage: string
  detail: string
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
        why.push({ stage: s.stage, detail: shortStageLabel(s.stage) })
      }
    } else if (s.outcome === 'blocked' && s.cause && CONTROL_MAP[s.cause]) {
      why.push({ stage: s.stage, detail: `${CONTROL_MAP[s.cause].name} stopped it.` })
    } else if (s.outcome === 'blocked') {
      why.push({ stage: s.stage, detail: shortStageLabel(s.stage) })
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
    why.push({ stage: 'recovery', detail: 'Backups are ready to restore data.' })
  }

  return { run, score: Math.max(0, Math.min(100, score)), why }
}

function shortStageLabel(id: string): string {
  switch (id) {
    case 'delivery':
      return 'The phishing message got through.'
    case 'exploitation':
      return 'The attacker gained initial access.'
    case 'installation':
      return 'Persistence was established.'
    case 'c2':
      return 'Command and control was active.'
    case 'actions':
      return 'The objective was reached.'
    default:
      return 'Attack progressed.'
  }
}

export function noDefenseRun(objective: ObjectiveId): AttackRun {
  const byStage: Record<string, string> = {
    recon: 'Passive reconnaissance collected public information.',
    weaponization: 'A targeted phishing message was prepared.',
    delivery: 'The phishing email reached Alice. She opened it.',
    exploitation: 'Stolen credentials accepted. Initial access obtained.',
    installation: 'Persistence active.',
    c2: 'Command and control established.',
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

export function stoppedAtLabel(run: AttackRun): string {
  const labels: Record<string, string> = {
    reconnaissance: 'Reconnaissance',
    weaponization: 'Weaponization',
    delivery: 'Delivery',
    exploitation: 'Initial access',
    installation: 'Persistence',
    c2: 'Command & Control',
    actions: 'Actions on objectives',
  }
  return run.stoppedAt ? labels[run.stoppedAt] : 'Never fully stopped'
}
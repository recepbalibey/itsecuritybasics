/* Class 4 , Final mission: NORTHSTAR LABS attack simulation.
 *
 * A deterministic engine. The student configures password policy, MFA,
 * storage, roles, least privilege and default-deny; the engine replays the
 * attacker's seven attempts against that exact configuration. Every number
 * on screen is derived from the configuration, never invented.
 *
 * Simulation values are labelled "Lab Security Score" / "Configuration
 * Score" , educational, never a scientifically valid claim.
 */

import type { MfaMode } from './mfa'
import type { Permission, Principal } from './access'
import { can } from './access'

export type PasswordPolicy = 'weak' | 'good' | 'strong'
export type StorageKind = 'plaintext' | 'encrypted' | 'hashed' | 'password-hash'
export type RoleDesign = 'shared-admin' | 'role-based'

export interface FinalConfig {
  passwordPolicy: PasswordPolicy
  mfa: MfaMode
  storage: StorageKind
  roleDesign: RoleDesign
  leastPrivilege: boolean
  defaultDeny: boolean
}

export type AttemptAction = 'login' | 'read' | 'modify' | 'delete' | 'administer'

export interface CriticalResource {
  id: string
  actions: AttemptAction[]
}

export const CRITICAL_RESOURCES: CriticalResource[] = [
  { id: 'customer-data', actions: ['read'] },
  { id: 'source-code', actions: ['read'] },
  { id: 'financial-data', actions: ['read'] },
  { id: 'production', actions: ['modify'] },
  { id: 'backups', actions: ['delete'] },
  { id: 'accounts', actions: ['administer'] },
]

export interface AttackAttempt {
  id: number
  resourceId: string | null
  action: AttemptAction
  session: boolean
  allowed: boolean
  reached: boolean
  reason: 'mfa' | 'permission' | 'default-allow' | 'default-deny' | 'no-session'
}

export interface AttackReport {
  attempts: AttackAttempt[]
  identity: string[]
  reachable: string[]
  blastRadius: number
  protectedCount: number
  totalCritical: number
}

export function defaultConfig(): FinalConfig {
  return {
    passwordPolicy: 'weak',
    mfa: 'none',
    storage: 'plaintext',
    roleDesign: 'shared-admin',
    leastPrivilege: false,
    defaultDeny: false,
  }
}

export function buildPolicy(config: FinalConfig): Permission[] {
  const policy: Permission[] = []
  const employee = 'employee'
  const admin = 'admin'

  if (config.leastPrivilege) {
    // Minimal set a support employee really needs , none of the critical data.
    policy.push({ role: employee, action: 'read', resource: 'support-tickets' })
    policy.push({ role: employee, action: 'create', resource: 'support-tickets' })
    policy.push({ role: employee, action: 'modify', resource: 'support-tickets' })
  } else {
    // Broad read access granted to everyone , a careless default.
    policy.push({ role: employee, action: 'read', resource: 'customer-data' })
    policy.push({ role: employee, action: 'read', resource: 'source-code' })
    policy.push({ role: employee, action: 'read', resource: 'financial-data' })
  }

  if (config.roleDesign === 'role-based') {
    policy.push({ role: admin, action: 'read', resource: 'customer-data' })
    policy.push({ role: admin, action: 'read', resource: 'source-code' })
    policy.push({ role: admin, action: 'read', resource: 'financial-data' })
    policy.push({ role: admin, action: 'modify', resource: 'production' })
    policy.push({ role: admin, action: 'delete', resource: 'backups' })
    policy.push({ role: admin, action: 'administer', resource: 'accounts' })
  }

  return policy
}

export const ATTEMPT_DEFS: { id: number; resourceId: string | null; action: AttemptAction }[] = [
  { id: 1, resourceId: null, action: 'login' },
  { id: 2, resourceId: 'customer-data', action: 'read' },
  { id: 3, resourceId: 'source-code', action: 'read' },
  { id: 4, resourceId: 'financial-data', action: 'read' },
  { id: 5, resourceId: 'production', action: 'modify' },
  { id: 6, resourceId: 'backups', action: 'delete' },
  { id: 7, resourceId: 'accounts', action: 'administer' },
]

function authorize(config: FinalConfig, roles: string[], action: string, resource: string): { allowed: boolean; via: 'permission' | 'default-allow' | 'default-deny' } {
  const principal: Principal = { user: 'attacker', roles }
  const d = can(buildPolicy(config), principal, action as never, resource)
  if (d.allowed) return { allowed: true, via: 'permission' }
  if (!config.defaultDeny && roles.length > 0) return { allowed: true, via: 'default-allow' }
  return { allowed: false, via: 'default-deny' }
}

export function simulateAttack(config: FinalConfig): AttackReport {
  const mfaBlocks = config.mfa !== 'none'
  const adminGained = config.roleDesign === 'shared-admin' && config.passwordPolicy === 'weak' && !mfaBlocks

  const identity: string[] = []
  if (!mfaBlocks) {
    identity.push('employee')
    if (adminGained) identity.push('admin')
  }

  const reached = new Set<string>()

  const attempts: AttackAttempt[] = ATTEMPT_DEFS.map((def) => {
    if (def.id === 1) {
      if (mfaBlocks) return { ...def, session: false, allowed: false, reached: false, reason: 'mfa' }
      return { ...def, session: true, allowed: true, reached: false, reason: 'permission' }
    }
    if (identity.length === 0) {
      return { ...def, session: false, allowed: false, reached: false, reason: 'no-session' }
    }
    const res = CRITICAL_RESOURCES.find((r) => r.id === def.resourceId)
    const action = res && res.actions.includes(def.action as never) ? def.action : 'read'
    const decision = authorize(config, identity, action, def.resourceId ?? '')
    const isCritical = CRITICAL_RESOURCES.some((r) => r.id === def.resourceId)
    if (decision.allowed && def.resourceId && isCritical) reached.add(def.resourceId)
    return {
      ...def,
      session: true,
      allowed: decision.allowed,
      reached: decision.allowed && isCritical,
      reason: decision.via,
    }
  })

  const reachable = [...reached]
  const totalCritical = CRITICAL_RESOURCES.length
  return {
    attempts,
    identity,
    reachable,
    blastRadius: reachable.length,
    protectedCount: totalCritical - reachable.length,
    totalCritical,
  }
}

/* ---- Configuration score ---- */

export interface ScoreDimension {
  id: string
  label: string
  value: number
  max: number
}

export interface ConfigScore {
  total: number
  max: number
  dimensions: ScoreDimension[]
}

const PASS_WORTH: Record<PasswordPolicy, number> = { weak: 0, good: 14, strong: 20 }
const MFA_WORTH: Record<MfaMode, number> = { none: 0, sms: 8, totp: 18, push: 18, key: 25 }
const STORAGE_WORTH: Record<StorageKind, number> = { plaintext: 0, encrypted: 8, hashed: 14, 'password-hash': 20 }

export function configScore(config: FinalConfig): ConfigScore {
  const dimensions: ScoreDimension[] = [
    { id: 'password', label: 'password', value: PASS_WORTH[config.passwordPolicy], max: 20 },
    { id: 'mfa', label: 'mfa', value: MFA_WORTH[config.mfa], max: 25 },
    { id: 'storage', label: 'storage', value: STORAGE_WORTH[config.storage], max: 20 },
    { id: 'roles', label: 'roles', value: config.roleDesign === 'role-based' ? 20 : 6, max: 20 },
    { id: 'least', label: 'least', value: config.leastPrivilege ? 10 : 0, max: 10 },
    { id: 'deny', label: 'deny', value: config.defaultDeny ? 5 : 0, max: 5 },
  ]
  const total = dimensions.reduce((s, d) => s + d.value, 0)
  return { total, max: 100, dimensions }
}

/* ---- Attack path (for the visualization) ---- */

export type PathStatus = 'start' | 'ok' | 'blocked' | 'impact'

export interface PathNode {
  id: string
  status: PathStatus
  critical: boolean
}

export function attackPath(config: FinalConfig, report: AttackReport): PathNode[] {
  const nodes: PathNode[] = [{ id: 'start', status: 'start', critical: false }]
  const mfaBlocks = config.mfa !== 'none'
  nodes.push({ id: mfaBlocks ? 'login-blocked' : 'login', status: mfaBlocks ? 'blocked' : 'ok', critical: false })
  if (!mfaBlocks) {
    nodes.push({ id: 'identity', status: 'ok', critical: false })
    if (report.identity.includes('admin')) nodes.push({ id: 'admin', status: 'ok', critical: true })
  }
  for (const attempt of report.attempts) {
    if (attempt.id === 1) continue
    nodes.push({
      id: attempt.resourceId ?? `a${attempt.id}`,
      status: attempt.reached ? 'impact' : attempt.session ? 'blocked' : 'blocked',
      critical: true,
    })
  }
  return nodes
}
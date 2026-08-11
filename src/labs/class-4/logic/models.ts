/* Class 4 , Access-control models: DAC, MAC, RBAC + Bell-LaPadula & Biba.
 *
 * All simulations. Levels and rules are simplified to their teaching essence;
 * a decision always carries the specific rule that fired, so the UI can show
 * exactly WHY a request was allowed or denied.
 */

export type ModelKind = 'dac' | 'mac' | 'rbac'
export type ModelAction = 'read' | 'write'

/* ---- DAC / MAC / RBAC on one scenario ---- */

export interface ModelDecision {
  model: ModelKind
  allowed: boolean
  basis: 'owner' | 'policy' | 'role'
}

/**
 * One scenario, three models. The decision source differs even when the final
 * answer happens to match.
 */
export function modelDecision(model: ModelKind, ownerGrants: boolean, centralPolicyAllows: boolean, roleAllows: boolean): ModelDecision {
  switch (model) {
    case 'dac':
      return { model, allowed: ownerGrants, basis: 'owner' }
    case 'mac':
      return { model, allowed: centralPolicyAllows, basis: 'policy' }
    case 'rbac':
      return { model, allowed: roleAllows, basis: 'role' }
  }
}

/* ---- Bell-LaPadula (confidentiality) ---- */

export type BlLevel = 'public' | 'confidential' | 'secret' | 'top-secret'

export const BL_LEVELS: BlLevel[] = ['public', 'confidential', 'secret', 'top-secret']

export type BlReason = 'allowed' | 'no-read-up' | 'no-write-down'

export interface BlDecision {
  subject: BlLevel
  object: BlLevel
  action: ModelAction
  allowed: boolean
  reason: BlReason
  level: string
}

export function blIndex(level: BlLevel): number {
  return BL_LEVELS.indexOf(level)
}

export function blp(subject: BlLevel, object: BlLevel, action: ModelAction): BlDecision {
  const s = blIndex(subject)
  const o = blIndex(object)
  let allowed = true
  let reason: BlReason = 'allowed'
  if (action === 'read' && s < o) {
    allowed = false
    reason = 'no-read-up'
  } else if (action === 'write' && s > o) {
    allowed = false
    reason = 'no-write-down'
  }
  return { subject, object, action, allowed, reason, level: object }
}

/* ---- Biba (integrity) ---- */

export type BibaLevel = 'untrusted' | 'normal' | 'trusted'

export const BIBA_LEVELS: BibaLevel[] = ['untrusted', 'normal', 'trusted']

export type BibaReason = 'allowed' | 'no-read-down' | 'no-write-up'

export interface BibaDecision {
  subject: BibaLevel
  object: BibaLevel
  action: ModelAction
  allowed: boolean
  reason: BibaReason
  level: string
}

export function bibaIndex(level: BibaLevel): number {
  return BIBA_LEVELS.indexOf(level)
}

export function biba(subject: BibaLevel, object: BibaLevel, action: ModelAction): BibaDecision {
  const s = bibaIndex(subject)
  const o = bibaIndex(object)
  let allowed = true
  let reason: BibaReason = 'allowed'
  if (action === 'read' && s > o) {
    allowed = false
    reason = 'no-read-down'
  } else if (action === 'write' && s < o) {
    allowed = false
    reason = 'no-write-up'
  }
  return { subject, object, action, allowed, reason, level: object }
}
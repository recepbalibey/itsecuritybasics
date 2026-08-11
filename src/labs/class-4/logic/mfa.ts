/* Class 4 , MFA (second-factor) simulation model.
 *
 * Deterministic outcome table. Teaching point: MFA changes the attacker's
 * problem, and phishing-resistant MFA changes it much more. Roles are kept
 * small and never presented as a realistic attack framework , the vectors
 * are clearly SIMULATED.
 */

export type MfaMode = 'none' | 'sms' | 'totp' | 'push' | 'key'
export type MfaVector = 'reuse' | 'phishing' | 'simswap' | 'relay' | 'theft'

export const MFA_ORDER: MfaMode[] = ['none', 'sms', 'totp', 'push', 'key']

export function mfaIndex(mode: MfaMode): number {
  return MFA_ORDER.indexOf(mode)
}

export interface MfaOutcome {
  mode: MfaMode
  vector: MfaVector
  blocked: boolean
  step: 'password' | 'second-factor'
  rule: 'no-mfa' | 'challenge' | 'bypassed'
  codeLength?: number
}

const BREAKS_BY_MODE: Record<Exclude<MfaMode, 'none'>, MfaVector[]> = {
  sms: ['phishing', 'relay', 'simswap', 'theft'],
  totp: ['phishing', 'relay', 'theft'],
  push: ['relay', 'phishing'],
  key: [],
}

export function mfaOutcome(mode: MfaMode, vector: MfaVector): MfaOutcome {
  if (mode === 'none') {
    return { mode, vector, blocked: false, step: 'password', rule: 'no-mfa' }
  }
  const breaks = BREAKS_BY_MODE[mode]
  const bypassed = breaks.includes(vector)
  return {
    mode,
    vector,
    blocked: !bypassed,
    step: 'second-factor',
    rule: bypassed ? 'bypassed' : 'challenge',
    codeLength: mode === 'sms' || mode === 'totp' ? 6 : undefined,
  }
}

export const VECTOR_LABELS: Record<MfaVector, string> = {
  reuse: 'reuse',
  phishing: 'phishing',
  simswap: 'simswap',
  relay: 'relay',
  theft: 'theft',
}

export const MODE_NOTES: Record<MfaMode, string> = {
  none: 'mode-none',
  sms: 'mode-sms',
  totp: 'mode-totp',
  push: 'mode-push',
  key: 'mode-key',
}

/* ---- MFA decision game ---- */

export type RiskBand = 'low' | 'medium' | 'high'
export type ChoiceClass = 'weak' | 'good' | 'excellent' | 'overkill'

export interface MfaDecision {
  scenarioId: string
  minIndex: number
  ordinaryIndex: number
  risk: RiskBand
  acceptable: boolean
  klass: ChoiceClass
  note: string
}

/**
 * Whether a chosen MFA method is acceptable for a scenario's risk.
 * minIndex = weakest acceptable method. Choosing far above a LOW-risk
 * scenario is still valid but flagged as overkill (cost/UX trade-off) , 
 * a hardware key everywhere is NOT the only valid answer.
 */
export function mfaChoice(scenarioId: string, risk: RiskBand, minIndex: number, chosenIndex: number): MfaDecision {
  let acceptable = chosenIndex >= minIndex
  let klass: ChoiceClass
  let note = ''

  if (!acceptable) {
    klass = 'weak'
    note = 'too-weak'
  } else if (chosenIndex === minIndex) {
    if (risk === 'high') {
      klass = 'good'
      note = 'high-min'
    } else if (risk === 'medium') {
      klass = 'good'
      note = 'good'
    } else {
      klass = 'good'
      note = 'good-low'
    }
  } else if (risk === 'low') {
    klass = 'overkill'
    note = 'overkill-low'
  } else if (risk === 'medium') {
    klass = 'excellent'
    note = 'excellent-medium'
  } else {
    klass = 'excellent'
    note = 'high-risk'
  }

  return { scenarioId, minIndex, ordinaryIndex: chosenIndex, risk, acceptable, klass, note }
}
export type MilestoneId =
  | 'unsafe-understood'
  | 'secure-built'
  | 'tls-validated'
  | 'mitm-blocked'
  | 'vpn-understood'
  | 'ssh-verified'
  | 'pgp-understood'
  | 'protocol-matched'
  | 'challenge-complete'
  | 'investigation-complete'

export const TOTAL_LABS = 11

export interface Lab7State {
  step: number; unlocked: number; completed: number[]; milestones: MilestoneId[]; isFocus: boolean; complete: boolean
  channelCorrect: number; channelTotal: number
  tlsCorrect: number; tlsTotal: number
  mitmCorrect: number; mitmTotal: number
  vpnCorrect: number; vpnTotal: number
  sshCorrect: number; sshTotal: number
  pgpCorrect: number; pgpTotal: number
  protocolCorrect: number; protocolTotal: number
  challengeScore: number; challengeMax: number
  misconceptionCorrect: number; misconceptionTotal: number
}

export type Lab7Action =
  | { type: 'GOTO'; step: number }
  | { type: 'COMPLETE_LAB'; step: number; milestone?: MilestoneId }
  | { type: 'ADD_CHANNEL'; ok: boolean }
  | { type: 'ADD_TLS'; ok: boolean }
  | { type: 'ADD_MITM'; ok: boolean }
  | { type: 'ADD_VPN'; ok: boolean }
  | { type: 'ADD_SSH'; ok: boolean }
  | { type: 'ADD_PGP'; ok: boolean }
  | { type: 'ADD_PROTOCOL'; ok: boolean }
  | { type: 'SET_CHALLENGE'; score: number; max: number }
  | { type: 'ADD_MISCONCEPTION'; ok: boolean }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }
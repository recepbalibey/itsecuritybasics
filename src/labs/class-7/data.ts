import type { MilestoneId } from './types'

export interface C7LabDef { key: string; milestone: MilestoneId | null }

export const C7_LABS: C7LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'unsafe', milestone: 'unsafe-understood' },
  { key: 'secure', milestone: 'secure-built' },
  { key: 'tls', milestone: 'tls-validated' },
  { key: 'mitm', milestone: 'mitm-blocked' },
  { key: 'vpn', milestone: 'vpn-understood' },
  { key: 'ssh', milestone: 'ssh-verified' },
  { key: 'pgp', milestone: 'pgp-understood' },
  { key: 'protocol', milestone: 'protocol-matched' },
  { key: 'challenge', milestone: 'challenge-complete' },
  { key: 'debrief', milestone: 'investigation-complete' },
]

export const VPN_DEBUNK = [
  { attacker: 'Public WiFi attacker', canSee: false, reason: 'Traffic is encrypted between laptop and VPN endpoint.' },
  { attacker: 'ISP', canSee: false, reason: 'ISP sees encrypted traffic to the VPN server, not the plaintext.' },
  { attacker: 'VPN provider', canSee: true, reason: 'VPN provider terminates the tunnel and can observe the traffic.' },
  { attacker: 'Destination server', canSee: true, reason: 'Destination server receives the traffic after the VPN tunnel ends.' },
  { attacker: 'Local malware', canSee: true, reason: 'Malware on the endpoint can see data before it enters the tunnel.' },
]

export const DEFENSE_OPTIONS = [
  { id: 'tls', label: 'Enable TLS' },
  { id: 'cert-validation', label: 'Certificate validation' },
  { id: 'vpn', label: 'VPN' },
  { id: 'ipsec', label: 'IPsec' },
  { id: 'ssh-verify', label: 'SSH host verification' },
  { id: 'pgp', label: 'OpenPGP' },
  { id: 'smime', label: 'S/MIME' },
  { id: 'signatures', label: 'Digital signatures' },
]

export const REFLECTION_QUESTIONS = [
  { id: 'r1', prompt: 'What would happen if your TLS certificate validation was disabled?' },
  { id: 'r2', prompt: 'Why does a VPN protect against a WiFi attacker but not the VPN provider itself?' },
  { id: 'r3', prompt: 'Which communication protocol would you trust most and why?' },
]

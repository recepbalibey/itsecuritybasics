/* Class 6 , Network topology and DMZ architecture */

export type Zone = 'INTERNET' | 'DMZ' | 'INTERNAL'

export interface NetworkNode {
  id: string
  label: string
  zone: Zone
  ip: string
  exposed: boolean
}

export interface DmzArchitecture {
  nodes: NetworkNode[]
  allowedConnections: { from: string; to: string; port: number; protocol: string }[]
}

export const TRUST_LEVELS: Record<Zone, { level: number; label: string; description: string }> = {
  INTERNET: { level: 0, label: 'Internet', description: 'Untrusted public network. No implicit trust.' },
  DMZ: { level: 1, label: 'DMZ', description: 'Semi-trusted zone for public-facing services. Separated from internal network.' },
  INTERNAL: { level: 2, label: 'Internal', description: 'Trusted zone for internal systems, employees and sensitive data.' },
}

export function correctDmzPlacement(nodeId: string): Zone {
  switch (nodeId) {
    case 'web-server': return 'DMZ'
    case 'mail-server': return 'DMZ'
    case 'dns-server': return 'DMZ'
    case 'database': return 'INTERNAL'
    case 'employee-pc': return 'INTERNAL'
    case 'admin-pc': return 'INTERNAL'
    default: return 'INTERNAL'
  }
}

export interface DmzAnswer {
  nodeId: string
  zone: Zone
  correct: boolean
}

export function checkDmzPlacement(placements: { nodeId: string; zone: Zone }[]): DmzAnswer[] {
  return placements.map((p) => ({
    nodeId: p.nodeId,
    zone: p.zone,
    correct: correctDmzPlacement(p.nodeId) === p.zone,
  }))
}

export interface DmzPolicyRule {
  from: string
  to: string
  port: number
  protocol: string
  required: boolean
}

export function checkDmzPolicy(configured: DmzPolicyRule[], requirements: DmzPolicyRule[]): { correct: number; total: number; missing: DmzPolicyRule[] } {
  const correct = requirements.filter((r) =>
    configured.some((c) => c.from === r.from && c.to === r.to && c.port === r.port && c.protocol === r.protocol),
  ).length
  const missing = requirements.filter((r) =>
    !configured.some((c) => c.from === r.from && c.to === r.to && c.port === r.port && c.protocol === r.protocol),
  )
  return { correct, total: requirements.length, missing }
}
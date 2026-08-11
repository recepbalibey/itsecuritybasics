/* Class 6 , Firewall packet-filtering engine.
   Deterministic first-match evaluation with default policy. */

export type Protocol = 'TCP' | 'UDP' | 'ICMP'
export type Direction = 'INBOUND' | 'OUTBOUND'
export type FirewallAction = 'ALLOW' | 'DENY'

export interface Packet {
  id: number
  timestamp: string
  sourceIP: string
  destinationIP: string
  sourcePort: number
  destinationPort: number
  protocol: Protocol
  direction: Direction
}

export interface FirewallRule {
  id: number
  priority: number
  action: FirewallAction
  source: string
  destination: string
  protocol: Protocol | 'ANY'
  sourcePort: number | 'ANY'
  destinationPort: number | 'ANY'
  direction: Direction | 'ANY'
  enabled: boolean
  description: string
}

export type DefaultPolicy = 'ALLOW' | 'DENY'

export interface RuleEvaluation {
  packet: Packet
  matchedRule: FirewallRule | null
  action: FirewallAction
  reason: string
  logEntry: string
}

export function matchRule(rule: FirewallRule, packet: Packet): boolean {
  if (!rule.enabled) return false
  if (rule.protocol !== 'ANY' && rule.protocol !== packet.protocol) return false
  if (rule.direction !== 'ANY' && rule.direction !== packet.direction) return false
  if (rule.source !== 'ANY' && !ipMatches(rule.source, packet.sourceIP)) return false
  if (rule.destination !== 'ANY' && !ipMatches(rule.destination, packet.destinationIP)) return false
  if (rule.sourcePort !== 'ANY' && rule.sourcePort !== packet.sourcePort) return false
  if (rule.destinationPort !== 'ANY' && rule.destinationPort !== packet.destinationPort) return false
  return true
}

function ipMatches(pattern: string, ip: string): boolean {
  if (pattern === 'ANY') return true
  if (pattern.includes('/')) {
    const [net, bits] = pattern.split('/')
    return ipInCidr(ip, net, parseInt(bits))
  }
  return pattern === ip
}

function ipInCidr(ip: string, net: string, bits: number): boolean {
  const ipNum = ipToNum(ip)
  const netNum = ipToNum(net)
  const mask = ~(2 ** (32 - bits) - 1) >>> 0
  return (ipNum & mask) === (netNum & mask)
}

function ipToNum(ip: string): number {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0)
}

export function evaluatePacket(
  packet: Packet,
  rules: FirewallRule[],
  defaultPolicy: DefaultPolicy,
): RuleEvaluation {
  const sorted = [...rules].sort((a, b) => a.priority - b.priority)
  for (const rule of sorted) {
    if (matchRule(rule, packet)) {
      return {
        packet,
        matchedRule: rule,
        action: rule.action,
        reason: `Matched rule #${rule.priority}: ${rule.description}`,
        logEntry: `${packet.timestamp} ${rule.action} ${packet.protocol} ${packet.sourceIP}:${packet.sourcePort} → ${packet.destinationIP}:${packet.destinationPort}`,
      }
    }
  }
  return {
    packet,
    matchedRule: null,
    action: defaultPolicy,
    reason: `No matching rule. Default policy: ${defaultPolicy}`,
    logEntry: `${packet.timestamp} ${defaultPolicy} ${packet.protocol} ${packet.sourceIP}:${packet.sourcePort} → ${packet.destinationIP}:${packet.destinationPort} [default]`,
  }
}

export function ruleSummary(rule: FirewallRule): string {
  return `#${rule.priority} ${rule.action} ${rule.source}:${rule.sourcePort} → ${rule.destination}:${rule.destinationPort} ${rule.protocol}`.replace(/:ANY/g, '')
}

export function isOverlyBroad(rule: FirewallRule): { broad: boolean; reason: string } {
  const broad = rule.source === 'ANY' && rule.destination === 'ANY' && rule.protocol === 'ANY' && rule.destinationPort === 'ANY'
  return {
    broad,
    reason: broad
      ? 'This rule allows traffic to every destination. Consider restricting source, destination, protocol, or port.'
      : '',
  }
}

export function exposureCount(rules: FirewallRule[]): number {
  let c = 0
  for (const r of rules) {
    if (!r.enabled) continue
    if (r.action === 'ALLOW' && isOverlyBroad(r).broad) c += 3
    else if (r.action === 'ALLOW' && r.source === 'ANY' && r.destinationPort !== 'ANY') c += 1
    else if (r.action === 'ALLOW' && r.destination === 'ANY') c += 2
  }
  return c
}
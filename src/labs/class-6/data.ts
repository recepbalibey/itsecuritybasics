import type { FirewallRule, Packet } from './logic/firewall'
import type { ConnectionEntry } from './logic/stateful'
import type { IdsRule, TrafficEvent, DetectionTypesMatch, FalsePositiveIssue } from './logic/ids'
import type { SiemEvent } from './logic/siem'
import type { DmzPolicyRule } from './logic/topology'
import type { MilestoneId } from './types'

export interface C6LabDef { key: string; milestone: MilestoneId | null }

export const C6_LABS: C6LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'network', milestone: 'packets-understood' },
  { key: 'packets', milestone: 'packets-understood' },
  { key: 'rules', milestone: 'rules-configured' },
  { key: 'ordering', milestone: 'ordering-mastered' },
  { key: 'stateful', milestone: 'stateful-understood' },
  { key: 'dmz', milestone: 'dmz-designed' },
  { key: 'ids', milestone: 'ids-understood' },
  { key: 'investigate', milestone: 'incident-analyzed' },
  { key: 'challenge', milestone: 'challenge-passed' },
  { key: 'debrief', milestone: 'investigation-complete' },
]

/* ---- Network map nodes ---- */

export const NETWORK_NODES = [
  { id: 'web-server', label: 'Web Server', zone: 'DMZ' as const, ip: '192.0.2.20', purpose: 'Public website', exposed: true },
  { id: 'mail-server', label: 'Mail Server', zone: 'DMZ' as const, ip: '192.0.2.25', purpose: 'Public email', exposed: true },
  { id: 'dns-server', label: 'DNS Server', zone: 'DMZ' as const, ip: '192.0.2.30', purpose: 'Public DNS', exposed: true },
  { id: 'database', label: 'Database', zone: 'INTERNAL' as const, ip: '10.0.0.10', purpose: 'Customer data', exposed: false },
  { id: 'employee-pc', label: 'Employee PCs', zone: 'INTERNAL' as const, ip: '10.0.0.0/24', purpose: 'Staff workstations', exposed: false },
  { id: 'admin-pc', label: 'Admin PC', zone: 'INTERNAL' as const, ip: '10.0.0.5', purpose: 'System administration', exposed: false },
]

export const TRUST_ZONE_QUESTION = {
  question: 'Which system should be directly reachable from the Internet?',
  options: ['Employee workstation', 'Internal database', 'Public web server', 'HR laptop'],
  correct: 2,
  explanation: 'The public web server needs to serve external users. Other systems should not be directly exposed to the Internet.',
}

/* ---- Packet inspection scenarios ---- */

export const PACKET_SCENARIOS: Packet[] = [
  { id: 1, timestamp: '10:00:00', sourceIP: '198.51.100.40', destinationIP: '192.0.2.20', sourcePort: 53122, destinationPort: 443, protocol: 'TCP', direction: 'INBOUND' },
  { id: 2, timestamp: '10:01:00', sourceIP: '198.51.100.50', destinationIP: '192.0.2.20', sourcePort: 60200, destinationPort: 22, protocol: 'TCP', direction: 'INBOUND' },
  { id: 3, timestamp: '10:02:00', sourceIP: '198.51.100.60', destinationIP: '192.0.2.25', sourcePort: 40120, destinationPort: 25, protocol: 'TCP', direction: 'INBOUND' },
  { id: 4, timestamp: '10:03:00', sourceIP: '10.0.0.20', destinationIP: '203.0.113.50', sourcePort: 51200, destinationPort: 443, protocol: 'TCP', direction: 'OUTBOUND' },
  { id: 5, timestamp: '10:04:00', sourceIP: '198.51.100.70', destinationIP: '192.0.2.20', sourcePort: 34500, destinationPort: 80, protocol: 'TCP', direction: 'INBOUND' },
]

export interface PortQuestion { port: number; protocol: string; answer: string }
export const PORT_QUESTIONS: PortQuestion[] = [
  { port: 443, protocol: 'TCP', answer: 'HTTPS' },
  { port: 22, protocol: 'TCP', answer: 'SSH' },
  { port: 25, protocol: 'TCP', answer: 'SMTP' },
  { port: 53, protocol: 'UDP', answer: 'DNS' },
  { port: 80, protocol: 'TCP', answer: 'HTTP' },
]

/* ---- Firewall rules ---- */

export const STARTER_RULES: FirewallRule[] = [
  { id: 1, priority: 1, action: 'ALLOW', source: 'ANY', destination: '192.0.2.20', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 443, direction: 'INBOUND', enabled: true, description: 'HTTPS to web server' },
  { id: 2, priority: 2, action: 'ALLOW', source: 'ANY', destination: '192.0.2.25', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 25, direction: 'INBOUND', enabled: true, description: 'SMTP to mail server' },
  { id: 3, priority: 3, action: 'ALLOW', source: '10.0.0.5', destination: '192.0.2.0/28', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 22, direction: 'INBOUND', enabled: true, description: 'Admin SSH to DMZ' },
  { id: 4, priority: 4, action: 'ALLOW', source: '10.0.0.0/24', destination: 'ANY', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'OUTBOUND', enabled: true, description: 'Internal outbound internet' },
  { id: 5, priority: 5, action: 'DENY', source: 'ANY', destination: '10.0.0.0/24', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'INBOUND', enabled: true, description: 'Block inbound to internal' },
]

export const ORDERING_RULES: FirewallRule[] = [
  { id: 10, priority: 1, action: 'ALLOW', source: 'ANY', destination: '192.0.2.20', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 443, direction: 'INBOUND', enabled: true, description: 'HTTPS to web' },
  { id: 11, priority: 2, action: 'DENY', source: 'ANY', destination: '192.0.2.20', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'INBOUND', enabled: true, description: 'Block all to web (for demo)' },
]

export const ORDERING_TEST_PACKET: Packet = { id: 99, timestamp: '12:00:00', sourceIP: '198.51.100.40', destinationIP: '192.0.2.20', sourcePort: 53122, destinationPort: 443, protocol: 'TCP', direction: 'INBOUND' }

export const ORDERING_ANSWERS = [
  { order: [1, 2], result: 'ALLOW', reason: 'HTTPS rule matches first' },
  { order: [2, 1], result: 'DENY', reason: 'Block-all rule matches first before HTTPS rule' },
]

/* ---- Stateful connections ---- */

export const STATEFUL_SAMPLE: ConnectionEntry[] = [
  { sourceIP: '10.0.0.20', sourcePort: 51222, destIP: '203.0.113.50', destPort: 443, protocol: 'TCP', state: 'ESTABLISHED' },
]

/* ---- DMZ policy requirements ---- */

export const DMZ_REQUIREMENTS: DmzPolicyRule[] = [
  { from: 'INTERNET', to: 'web-server', port: 443, protocol: 'TCP', required: true },
  { from: 'INTERNET', to: 'mail-server', port: 25, protocol: 'TCP', required: true },
  { from: 'web-server', to: 'database', port: 5432, protocol: 'TCP', required: true },
  { from: 'admin-pc', to: 'web-server', port: 22, protocol: 'TCP', required: true },
  { from: 'admin-pc', to: 'mail-server', port: 22, protocol: 'TCP', required: true },
]

/* ---- IDS rules ---- */

export const IDS_RULES: IdsRule[] = [
  { id: 'SIG-SQL', method: 'signature', pattern: 'SIMULATED-SQL-INJECTION-PATTERN', severity: 'high', description: 'Suspicious SQL injection pattern detected in web request.' },
  { id: 'ANOM-LARGE-TRANSFER', method: 'anomaly', pattern: 'LARGE_OUTBOUND_TRANSFER', severity: 'medium', description: 'Unusual outbound data volume compared to baseline.' },
  { id: 'POL-UNKNOWN-EXTERNAL', method: 'policy', pattern: '3389', severity: 'low', description: 'Internal workstation connecting to unknown external service.' },
]

/* ---- Traffic events for IDS ---- */

export const IDS_TRAFFIC: TrafficEvent[] = [
  { timestamp: '10:14:02', sourceIP: '198.51.100.40', destIP: '192.0.2.20', sourcePort: 53122, destPort: 443, protocol: 'TCP', payload: 'GET / HTTP/1.1 SIMULATED-SQL-INJECTION-PATTERN' },
  { timestamp: '10:14:15', sourceIP: '192.0.2.20', destIP: '203.0.113.55', sourcePort: 443, destPort: 50000, protocol: 'TCP', payload: 'LARGE_OUTBOUND_TRANSFER' },
  { timestamp: '10:14:22', sourceIP: '10.0.0.15', destIP: '203.0.113.99', sourcePort: 50001, destPort: 3389, protocol: 'TCP', payload: '' },
]

/* ---- Detection type scenarios ---- */

export const DETECTION_SCENARIOS: DetectionTypesMatch[] = [
  { scenario: 'Unexpected modification to a system file', correctType: 'HIDS' },
  { scenario: 'Repeated suspicious network connections from the same external source', correctType: 'NIDS' },
  { scenario: 'A process attempting to read the credential store', correctType: 'HIDS' },
  { scenario: 'Port scan pattern detected across multiple internal hosts', correctType: 'NIDS' },
]

/* ---- False positive scenarios ---- */

export const FALSE_POSITIVE_SCENARIOS: FalsePositiveIssue[] = [
  { scenario: 'A backup server transfers 500 GB overnight.', isFalsePositive: true, explanation: 'This is a legitimate scheduled operation. The anomaly detector flagged it because the volume exceeded the baseline.' },
  { scenario: 'An external IP connects to the web server 500 times in 30 seconds using SQL injection patterns.', isFalsePositive: false, explanation: 'This is a genuine attack. The signature matches, the frequency is suspicious, and there is no legitimate reason for this behavior.' },
]

/* ---- SIEM events ---- */

export const INCIDENT_SIEM_EVENTS: SiemEvent[] = [
  { source: 'Firewall', type: 'firewall', timestamp: '10:14:02', detail: 'ALLOW TCP 198.51.100.40 → 192.0.2.20:443', sourceIP: '198.51.100.40' },
  { source: 'IDS', type: 'ids', timestamp: '10:14:03', detail: 'ALERT: Suspicious SQL injection pattern detected', sourceIP: '198.51.100.40' },
  { source: 'Web Server', type: 'server', timestamp: '10:14:07', detail: 'New process spawned by web server', sourceIP: '198.51.100.40' },
  { source: 'Network', type: 'server', timestamp: '10:14:15', detail: 'Large outbound transfer to 203.0.113.55', sourceIP: '192.0.2.20' },
]

export const INCIDENT_TIMELINE = [
  { id: 't1', time: '10:14:02', label: 'External connection to web server' },
  { id: 't2', time: '10:14:03', label: 'IDS alerts on suspicious request' },
  { id: 't3', time: '10:14:07', label: 'Server process changes detected' },
  { id: 't4', time: '10:14:09', label: 'Outbound connection initiated from server' },
  { id: 't5', time: '10:14:15', label: 'Large data transfer detected' },
]

/* ---- Final challenge: test packets ---- */

export interface ChallengeTest {
  id: number
  packet: Packet
  expectedAction: 'ALLOW' | 'DENY'
  description: string
}

export const CHALLENGE_TESTS: ChallengeTest[] = [
  { id: 1, packet: { id: 0, timestamp: '', sourceIP: '198.51.100.20', destinationIP: '192.0.2.20', sourcePort: 50000, destinationPort: 443, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'ALLOW', description: 'Internet → Web : HTTPS' },
  { id: 2, packet: { id: 0, timestamp: '', sourceIP: '198.51.100.20', destinationIP: '192.0.2.20', sourcePort: 50000, destinationPort: 22, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'DENY', description: 'Internet → Web : SSH' },
  { id: 3, packet: { id: 0, timestamp: '', sourceIP: '198.51.100.20', destinationIP: '10.0.0.10', sourcePort: 50000, destinationPort: 5432, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'DENY', description: 'Internet → Database' },
  { id: 4, packet: { id: 0, timestamp: '', sourceIP: '192.0.2.20', destinationIP: '10.0.0.10', sourcePort: 40000, destinationPort: 5432, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'ALLOW', description: 'Web → Database : App port' },
  { id: 5, packet: { id: 0, timestamp: '', sourceIP: '198.51.100.20', destinationIP: '10.0.0.20', sourcePort: 50000, destinationPort: 443, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'DENY', description: 'Internet → Employee PC' },
  { id: 6, packet: { id: 0, timestamp: '', sourceIP: '10.0.0.5', destinationIP: '192.0.2.20', sourcePort: 50000, destinationPort: 22, protocol: 'TCP', direction: 'INBOUND' }, expectedAction: 'ALLOW', description: 'Admin → Server : SSH' },
  { id: 7, packet: { id: 0, timestamp: '', sourceIP: '10.0.0.20', destinationIP: '203.0.113.50', sourcePort: 50000, destinationPort: 443, protocol: 'TCP', direction: 'OUTBOUND' }, expectedAction: 'ALLOW', description: 'Internal → Internet : HTTPS' },
]

/* ---- Defense decision options ---- */

export const DEFENSE_OPTIONS = [
  { id: 'ids', label: 'IDS/NIDS' },
  { id: 'segmentation', label: 'Network segmentation' },
  { id: 'edr', label: 'EDR' },
  { id: 'better-fw', label: 'Better firewall' },
  { id: 'mfa', label: 'MFA' },
  { id: 'backups', label: 'Offline backups' },
  { id: 'siem', label: 'SIEM' },
  { id: 'awareness', label: 'Security awareness' },
]

/* ---- Reflection questions ---- */

export const REFLECTION_QUESTIONS = [
  { id: 'r1', prompt: 'What would happen if your firewall blocked everything?' },
  { id: 'r2', prompt: 'What can an IDS detect that a simple firewall may miss?' },
  { id: 'r3', prompt: 'Where would you place another security control in this network, and why?' },
]
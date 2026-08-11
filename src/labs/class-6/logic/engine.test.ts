import { describe, expect, it } from 'vitest'
import { evaluatePacket, matchRule, isOverlyBroad, exposureCount, type FirewallRule, type Packet } from './firewall'
import { createStateTable, addConnection, checkStateful } from './stateful'
import { evaluateIds, checkDetectionType, idsVsIpsQuestion, checkFalsePositive } from './ids'
import { correlate } from './siem'
import { checkDmzPlacement, correctDmzPlacement, checkDmzPolicy } from './topology'

describe('firewall engine', () => {
  const rules: FirewallRule[] = [
    { id: 1, priority: 1, action: 'ALLOW', source: 'ANY', destination: '192.0.2.20', protocol: 'TCP', sourcePort: 'ANY', destinationPort: 443, direction: 'INBOUND', enabled: true, description: 'HTTPS to web server' },
    { id: 2, priority: 2, action: 'DENY', source: 'ANY', destination: '10.0.0.0/24', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'INBOUND', enabled: true, description: 'Block internal access' },
    { id: 3, priority: 3, action: 'ALLOW', source: '10.0.0.0/24', destination: 'ANY', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'OUTBOUND', enabled: true, description: 'Outbound internet' },
  ]

  const webPacket: Packet = { id: 1, timestamp: '10:00:00', sourceIP: '198.51.100.40', destinationIP: '192.0.2.20', sourcePort: 53122, destinationPort: 443, protocol: 'TCP', direction: 'INBOUND' }

  it('matches an allow rule', () => {
    const r = evaluatePacket(webPacket, rules, 'DENY')
    expect(r.action).toBe('ALLOW')
    expect(r.matchedRule?.id).toBe(1)
  })

  it('matches a deny rule', () => {
    const p: Packet = { ...webPacket, destinationIP: '10.0.0.15', destinationPort: 22 }
    const r = evaluatePacket(p, rules, 'DENY')
    expect(r.action).toBe('DENY')
  })

  it('falls back to default policy', () => {
    const p: Packet = { ...webPacket, sourceIP: '192.0.2.20', destinationIP: '198.51.100.40', direction: 'INBOUND' }
    const r = evaluatePacket(p, rules, 'DENY')
    expect(r.matchedRule).toBeNull()
    expect(r.action).toBe('DENY')
  })

  it('detects overly broad rules', () => {
    const broad: FirewallRule = { id: 9, priority: 9, action: 'ALLOW', source: 'ANY', destination: 'ANY', protocol: 'ANY', sourcePort: 'ANY', destinationPort: 'ANY', direction: 'ANY', enabled: true, description: 'Bad' }
    expect(isOverlyBroad(broad).broad).toBe(true)
  })

  it('counts exposure', () => {
    expect(exposureCount([rules[0], rules[1], rules[2]])).toBe(3)
  })

  it('CIDR matching works', () => {
    expect(matchRule({ ...rules[1], destination: '10.0.0.0/24' }, { ...webPacket, destinationIP: '10.0.0.1' })).toBe(true)
    expect(matchRule({ ...rules[1], destination: '10.0.0.0/24' }, { ...webPacket, destinationIP: '10.0.1.1' })).toBe(false)
  })
})

describe('stateful firewall', () => {
  it('allows new outbound connections', () => {
    const t = createStateTable()
    const r = checkStateful(t, '10.0.0.20', 51222, '203.0.113.50', 443, 'TCP', false)
    expect(r.allowed).toBe(true)
    expect(r.state).toBe('NEW')
  })

  it('blocks unsolicited inbound', () => {
    const t = createStateTable()
    const r = checkStateful(t, '203.0.113.50', 443, '10.0.0.20', 51222, 'TCP', true)
    expect(r.allowed).toBe(false)
  })

  it('allows return traffic for established', () => {
    const t = createStateTable()
    const c = addConnection(t, { sourceIP: '10.0.0.20', sourcePort: 51222, destIP: '203.0.113.50', destPort: 443, protocol: 'TCP', state: 'ESTABLISHED' })
    const r = checkStateful(c, '203.0.113.50', 443, '10.0.0.20', 51222, 'TCP', true)
    expect(r.allowed).toBe(true)
  })
})

describe('IDS engine', () => {
  it('generates alerts on signature match', () => {
    const alerts = evaluateIds(
      { timestamp: '10:00:00', sourceIP: '198.51.100.40', destIP: '192.0.2.20', sourcePort: 50000, destPort: 443, protocol: 'TCP', payload: 'SIMULATED-SUSPICIOUS-PATTERN-01' },
      [{ id: 'SIG01', method: 'signature', pattern: 'SIMULATED-SUSPICIOUS-PATTERN-01', severity: 'high', description: 'Suspicious web request pattern' }],
    )
    expect(alerts.length).toBe(1)
    expect(alerts[0].detectionMethod).toBe('signature')
  })

  it('detection type matching works', () => {
    expect(checkDetectionType({ scenario: 'File modification on host', correctType: 'HIDS' }, 'HIDS').correct).toBe(true)
  })

  it('IDS vs IPS distinction', () => {
    expect(idsVsIpsQuestion(true).blocks).toBe(true)
    expect(idsVsIpsQuestion(false).blocks).toBe(false)
  })

  it('false positive check', () => {
    expect(checkFalsePositive({ scenario: 'Backup transfer', isFalsePositive: true, explanation: 'Legitimate' }, true).correct).toBe(true)
  })
})

describe('SIEM correlation', () => {
  it('correlates events from same source across systems', () => {
    const events = [
      { source: 'firewall', type: 'firewall', timestamp: '10:00:00', detail: 'ALLOW', sourceIP: '198.51.100.40' },
      { source: 'ids', type: 'ids', timestamp: '10:00:01', detail: 'ALERT', sourceIP: '198.51.100.40' },
      { source: 'server', type: 'server', timestamp: '10:00:07', detail: 'New process', sourceIP: '198.51.100.40' },
    ]
    expect(correlate(events).length).toBeGreaterThan(0)
  })
})

describe('topology / DMZ', () => {
  it('places web and mail in DMZ', () => {
    expect(correctDmzPlacement('web-server')).toBe('DMZ')
    expect(correctDmzPlacement('mail-server')).toBe('DMZ')
    expect(correctDmzPlacement('database')).toBe('INTERNAL')
  })

  it('checks DMZ placements', () => {
    const r = checkDmzPlacement([
      { nodeId: 'web-server', zone: 'DMZ' },
      { nodeId: 'database', zone: 'DMZ' },
    ])
    expect(r[0].correct).toBe(true)
    expect(r[1].correct).toBe(false)
  })

  it('checks DMZ policy', () => {
    const req = [
      { from: 'INTERNET', to: 'web-server', port: 443, protocol: 'TCP', required: true },
      { from: 'web-server', to: 'database', port: 5432, protocol: 'TCP', required: true },
    ]
    const config = [
      { from: 'INTERNET', to: 'web-server', port: 443, protocol: 'TCP', required: true },
    ]
    const r = checkDmzPolicy(config, req)
    expect(r.correct).toBe(1)
    expect(r.missing.length).toBe(1)
  })
})
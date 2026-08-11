/* Class 6 , SIEM correlation engine (educational miniature) */

export interface SiemEvent {
  source: string
  type: string
  timestamp: string
  detail: string
  sourceIP: string
}

export interface SiemCorrelation {
  id: string
  events: SiemEvent[]
  confidence: string
  description: string
  explanation: string
}

export function correlate(events: SiemEvent[]): SiemCorrelation[] {
  const groups = new Map<string, SiemEvent[]>()
  for (const e of events) {
    const key = e.sourceIP
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(e)
  }
  const results: SiemCorrelation[] = []
  for (const [ip, evts] of groups) {
    if (evts.length >= 2) {
      const types = new Set(evts.map((e) => e.type))
      const hasFw = types.has('firewall')
      const hasIds = types.has('ids')
      const hasServer = types.has('server')
      if (hasFw && hasIds && hasServer) {
        results.push({
          id: `CORR-${ip.replace(/\./g, '-')}`,
          events: evts,
          confidence: 'SIMULATED',
          description: `Possible incident: ${ip} triggered alerts across firewall, IDS and server`,
          explanation:
            'When the same source triggers events in multiple security systems within a short time window, correlation increases confidence that this is not a false positive.',
        })
      } else if (hasIds && hasServer) {
        results.push({
          id: `CORR-${ip.replace(/\./g, '-')}`,
          events: evts,
          confidence: 'SIMULATED',
          description: `Suspicious activity from ${ip} , IDS and server anomalies detected`,
          explanation: 'Multiple indicators from different sources suggest this activity should be investigated.',
        })
      }
    }
  }
  return results
}

export function timelineOrder(events: { id: string; time: string }[]): string[] {
  return events.sort((a, b) => a.time.localeCompare(b.time)).map((e) => e.id)
}
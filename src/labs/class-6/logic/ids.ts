/* Class 6 , IDS/IPS simulation engine */

export type DetectionMethod = 'signature' | 'anomaly' | 'policy'
export type IdsSeverity = 'low' | 'medium' | 'high' | 'critical'
export type IdsStatus = 'alert' | 'blocked' | 'allowed'

export interface IdsRule {
  id: string
  method: DetectionMethod
  pattern: string
  severity: IdsSeverity
  description: string
}

export interface TrafficEvent {
  timestamp: string
  sourceIP: string
  destIP: string
  sourcePort: number
  destPort: number
  protocol: string
  payload?: string
}

export interface IdsAlert {
  id: string
  timestamp: string
  source: string
  destination: string
  protocol: string
  detectionMethod: DetectionMethod
  rule: string
  severity: IdsSeverity
  description: string
  status: IdsStatus
}

export function evaluateIds(event: TrafficEvent, rules: IdsRule[]): IdsAlert[] {
  const alerts: IdsAlert[] = []
  for (const rule of rules) {
    if (rule.method === 'signature' && event.payload && event.payload.includes(rule.pattern)) {
      alerts.push(makeAlert(event, rule, 'alert'))
    }
    if (rule.method === 'anomaly' && event.payload && event.payload.includes(rule.pattern)) {
      alerts.push(makeAlert(event, rule, 'alert'))
    }
    if (rule.method === 'policy' && event.destPort === parseInt(rule.pattern) && rule.pattern !== '0') {
      alerts.push(makeAlert(event, rule, 'alert'))
    }
  }
  return alerts
}

function makeAlert(event: TrafficEvent, rule: IdsRule, status: IdsStatus): IdsAlert {
  return {
    id: `ALERT-${rule.id}-${event.timestamp.replace(/[^0-9]/g, '')}`,
    timestamp: event.timestamp,
    source: `${event.sourceIP}:${event.sourcePort}`,
    destination: `${event.destIP}:${event.destPort}`,
    protocol: event.protocol,
    detectionMethod: rule.method,
    rule: rule.id,
    severity: rule.severity,
    description: rule.description,
    status,
  }
}

export interface DetectionTypesMatch {
  scenario: string
  correctType: 'HIDS' | 'NIDS'
}

export function checkDetectionType(scenario: DetectionTypesMatch, guess: 'HIDS' | 'NIDS'): { correct: boolean; explanation: string } {
  const correct = guess === scenario.correctType
  return {
    correct,
    explanation: correct
      ? `Correct. ${scenario.correctType} is the appropriate choice for this scenario.`
      : `Not quite. ${scenario.correctType} is the better fit because it observes the relevant data source.`,
  }
}

export function idsVsIpsQuestion(inline: boolean): { blocks: boolean; note: string } {
  return {
    blocks: inline,
    note: inline
      ? 'An IPS sits inline and can actively block traffic. This adds protection but risks blocking legitimate traffic on a false positive.'
      : 'IDS monitors passively and alerts. It cannot block traffic directly, but a false positive only creates an alert, not an outage.',
  }
}

export interface FalsePositiveIssue {
  scenario: string
  isFalsePositive: boolean
  explanation: string
}

export function checkFalsePositive(issue: FalsePositiveIssue, guess: boolean): { correct: boolean; explanation: string } {
  return {
    correct: guess === issue.isFalsePositive,
    explanation: guess === issue.isFalsePositive
      ? issue.explanation
      : `Not quite. ${issue.explanation}`,
  }
}
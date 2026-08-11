/* Class 5 , Social engineering classification engine */

export type SeChannel = 'email' | 'sms' | 'call' | 'physical' | 'web' | 'usb'

export type SeTechnique =
  | 'phishing'
  | 'spear-phishing'
  | 'smishing'
  | 'vishing'
  | 'baiting'
  | 'pretexting'
  | 'quid-pro-quo'
  | 'scareware'
  | 'tailgating'
  | 'shoulder-surfing'

export type ManipulationType =
  | 'urgency'
  | 'authority'
  | 'fear'
  | 'curiosity'
  | 'trust'
  | 'reward'
  | 'social-pressure'

export interface SeScenario {
  id: string
  technique: SeTechnique
  channel: SeChannel
  sender: string
  message: string
  indicators: string[]
  correctAction: string
  explanation: string
}

export interface Manipulation {
  type: ManipulationType
  label: string
  description: string
}

export const MANIPULATIONS: Manipulation[] = [
  { type: 'urgency', label: 'Urgency', description: 'A time constraint forces the victim to act before thinking.' },
  { type: 'authority', label: 'Authority', description: 'The message claims to come from a trusted organization or superior.' },
  { type: 'fear', label: 'Fear', description: 'A threat of loss, suspension or penalty pressures the victim to comply.' },
  { type: 'curiosity', label: 'Curiosity', description: 'An intriguing subject or offer creates a reason to click or open.' },
  { type: 'trust', label: 'Trust', description: 'The attacker exploits an existing relationship or builds rapport first.' },
  { type: 'reward', label: 'Reward', description: 'A promised benefit, prize or incentive motivates the action.' },
  { type: 'social-pressure', label: 'Social pressure', description: 'The victim feels observed or obliged to conform.' },
]

export function checkSeAnswer(technique: SeTechnique, guess: SeTechnique): { correct: boolean; explanation: string } {
  const correct = technique === guess
  return {
    correct,
    explanation: correct
      ? `Correct. ${techniqueLabel(technique)} , scenario matches the definition.`
      : `Not quite. This is ${techniqueLabel(technique)}, not ${techniqueLabel(guess)}.`,
  }
}

export function techniqueLabel(t: SeTechnique): string {
  switch (t) {
    case 'phishing': return 'phishing'
    case 'spear-phishing': return 'spear-phishing'
    case 'smishing': return 'smishing'
    case 'vishing': return 'vishing'
    case 'baiting': return 'baiting'
    case 'pretexting': return 'pretexting'
    case 'quid-pro-quo': return 'quid pro quo'
    case 'scareware': return 'scareware'
    case 'tailgating': return 'tailgating'
    case 'shoulder-surfing': return 'shoulder surfing'
  }
}
/* Class 5 , Malware behavior analysis */

export type BehaviorType =
  | 'credential-theft'
  | 'persistence'
  | 'c2-communication'
  | 'data-collection'
  | 'exfiltration'
  | 'execution'
  | 'encryption'

export interface LogEvent {
  time: string
  message: string
  suspicious: boolean
  behavior?: BehaviorType
}

export interface BehaviorQuestion {
  id: string
  logEvents: LogEvent[]
  behavior: BehaviorType
  prompt: string
}

export function checkBehavior(guess: BehaviorType, actual: BehaviorType): { correct: boolean; hint: string } {
  const correct = guess === actual
  return {
    correct,
    hint: correct
      ? `Correct. This pattern indicates ${behaviorLabel(actual)}.`
      : `Not quite. The evidence suggests ${behaviorLabel(actual)}, not ${behaviorLabel(guess)}.`,
  }
}

export function behaviorLabel(b: BehaviorType): string {
  switch (b) {
    case 'credential-theft': return 'credential theft'
    case 'persistence': return 'persistence'
    case 'c2-communication': return 'command & control'
    case 'data-collection': return 'data collection'
    case 'exfiltration': return 'exfiltration'
    case 'execution': return 'execution'
    case 'encryption': return 'encryption'
  }
}

/* ---- Persistence questions ---- */

export interface PersistenceQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

/* ---- C2 questions ---- */

export interface C2Question {
  id: string
  prompt: string
  connections: { time: string; source: string; dest: string; suspicious: boolean }[]
  correctMarked: boolean[]
  explanation: string
}
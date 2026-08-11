/* Class 7 , Communication channel simulation engine */

export type ChannelMode = 'plaintext' | 'encrypted' | 'integrity' | 'authenticated'
export type AttackerAction = 'observe' | 'modify' | 'block'
export type SecurityProperty = 'confidentiality' | 'integrity' | 'authentication'

export interface ChannelState {
  mode: ChannelMode | 'none'
  message: string
  delivered: boolean
  attackerView: string
  tamperDetected: boolean
  properties: SecurityProperty[]
}

export function initializeChannel(): ChannelState {
  return {
    mode: 'none',
    message: '',
    delivered: false,
    attackerView: '',
    tamperDetected: false,
    properties: [],
  }
}

export function sendMessage(
  mode: ChannelMode,
  message: string,
  attackerAction: AttackerAction,
  modifiedMessage?: string,
): ChannelState {
  const state: ChannelState = {
    mode,
    message,
    delivered: true,
    attackerView: '',
    tamperDetected: false,
    properties: [],
  }

  if (attackerAction === 'block') {
    return {
      ...state,
      delivered: false,
      attackerView: message,
      properties: [],
    }
  }

  if (mode === 'plaintext') {
    state.properties = []
    state.attackerView = message
    if (attackerAction === 'modify' && modifiedMessage) {
      state.message = modifiedMessage
      state.attackerView = message
    }
    return state
  }

  if (mode === 'encrypted') {
    state.properties = ['confidentiality']
    state.attackerView = '[ENCRYPTED]'
    if (attackerAction === 'modify' && modifiedMessage) {
      state.message = modifiedMessage
      state.attackerView = '[ENCRYPTED]'
    }
    return state
  }

  if (mode === 'integrity') {
    state.properties = ['confidentiality', 'integrity']
    state.attackerView = '[ENCRYPTED]'
    if (attackerAction === 'modify') {
      state.tamperDetected = true
    }
    return state
  }

  state.properties = ['confidentiality', 'integrity', 'authentication']
  state.attackerView = '[ENCRYPTED & AUTHENTICATED]'
  if (attackerAction === 'modify') {
    state.tamperDetected = true
  }
  return state
}

export function missingProperties(mode: ChannelMode): SecurityProperty[] {
  const all: SecurityProperty[] = ['confidentiality', 'integrity', 'authentication']
  const has = new Set(sendMessage(mode, 'test', 'observe').properties)
  return all.filter((p) => !has.has(p))
}

export function checkChannelAnswer(selected: SecurityProperty[]): { correct: boolean; missing: SecurityProperty[] } {
  const all: SecurityProperty[] = ['confidentiality', 'integrity', 'authentication']
  const missing = all.filter((p) => !selected.includes(p))
  return { correct: missing.length === 0, missing }
}
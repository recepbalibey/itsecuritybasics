import type { Lab7Action, Lab7State } from './types'

export const LS_KEY = 'itsb-lab7'

export function initialState(): Lab7State {
  return {
    step: 1, unlocked: 1, completed: [], milestones: [], isFocus: false, complete: false,
    channelCorrect: 0, channelTotal: 0, tlsCorrect: 0, tlsTotal: 0,
    mitmCorrect: 0, mitmTotal: 0, vpnCorrect: 0, vpnTotal: 0,
    sshCorrect: 0, sshTotal: 0, pgpCorrect: 0, pgpTotal: 0,
    protocolCorrect: 0, protocolTotal: 0, challengeScore: 0, challengeMax: 0,
    misconceptionCorrect: 0, misconceptionTotal: 0,
  }
}

function num(v: unknown): number { return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0 }
function clampStep(v: unknown): number { return typeof v === 'number' && v >= 1 && v <= 11 ? v : 1 }

export function loadLab(): Lab7State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const p = JSON.parse(raw) as Partial<Lab7State>
    return {
      step: clampStep(p.step), unlocked: clampStep(p.unlocked),
      completed: Array.isArray(p.completed) ? p.completed.filter(clampStep) : [],
      milestones: Array.isArray(p.milestones) ? p.milestones : [],
      isFocus: Boolean(p.isFocus), complete: Boolean(p.complete),
      channelCorrect: num(p.channelCorrect), channelTotal: num(p.channelTotal),
      tlsCorrect: num(p.tlsCorrect), tlsTotal: num(p.tlsTotal),
      mitmCorrect: num(p.mitmCorrect), mitmTotal: num(p.mitmTotal),
      vpnCorrect: num(p.vpnCorrect), vpnTotal: num(p.vpnTotal),
      sshCorrect: num(p.sshCorrect), sshTotal: num(p.sshTotal),
      pgpCorrect: num(p.pgpCorrect), pgpTotal: num(p.pgpTotal),
      protocolCorrect: num(p.protocolCorrect), protocolTotal: num(p.protocolTotal),
      challengeScore: num(p.challengeScore), challengeMax: num(p.challengeMax),
      misconceptionCorrect: num(p.misconceptionCorrect), misconceptionTotal: num(p.misconceptionTotal),
    }
  } catch { return initialState() }
}

export function saveLab(state: Lab7State) { try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch { /* */ } }
export function clearLab(): Lab7State { try { window.localStorage.removeItem(LS_KEY) } catch { /* */ }; return initialState() }

export function awardScore(state: Lab7State): number {
  const m = new Set(state.milestones)
  let s = 0
  if (m.has('unsafe-understood')) s += 10
  if (m.has('secure-built')) s += 10
  if (m.has('tls-validated')) s += 15
  if (m.has('mitm-blocked')) s += 15
  if (m.has('vpn-understood')) s += 10
  if (m.has('ssh-verified')) s += 10
  if (m.has('pgp-understood')) s += 10
  if (m.has('protocol-matched')) s += 10
  if (m.has('challenge-complete')) s += 10
  if (m.has('investigation-complete')) s += 5
  return Math.min(100, s)
}

function reducer(state: Lab7State, action: Lab7Action): Lab7State {
  switch (action.type) {
    case 'GOTO': if (action.step < 1 || action.step > 11) return state; if (action.step > state.unlocked) return state; return { ...state, step: action.step }
    case 'COMPLETE_LAB': {
      const completed = state.completed.includes(action.step) ? state.completed : [...state.completed, action.step]
      const milestones = action.milestone === undefined || state.milestones.includes(action.milestone) ? state.milestones : [...state.milestones, action.milestone]
      const unlocked = Math.min(11, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 11
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(11, action.step + 1) }
    }
    case 'ADD_CHANNEL': return { ...state, channelTotal: state.channelTotal + 1, channelCorrect: state.channelCorrect + (action.ok ? 1 : 0) }
    case 'ADD_TLS': return { ...state, tlsTotal: state.tlsTotal + 1, tlsCorrect: state.tlsCorrect + (action.ok ? 1 : 0) }
    case 'ADD_MITM': return { ...state, mitmTotal: state.mitmTotal + 1, mitmCorrect: state.mitmCorrect + (action.ok ? 1 : 0) }
    case 'ADD_VPN': return { ...state, vpnTotal: state.vpnTotal + 1, vpnCorrect: state.vpnCorrect + (action.ok ? 1 : 0) }
    case 'ADD_SSH': return { ...state, sshTotal: state.sshTotal + 1, sshCorrect: state.sshCorrect + (action.ok ? 1 : 0) }
    case 'ADD_PGP': return { ...state, pgpTotal: state.pgpTotal + 1, pgpCorrect: state.pgpCorrect + (action.ok ? 1 : 0) }
    case 'ADD_PROTOCOL': return { ...state, protocolTotal: state.protocolTotal + 1, protocolCorrect: state.protocolCorrect + (action.ok ? 1 : 0) }
    case 'SET_CHALLENGE': return { ...state, challengeScore: action.score, challengeMax: action.max }
    case 'ADD_MISCONCEPTION': return { ...state, misconceptionTotal: state.misconceptionTotal + 1, misconceptionCorrect: state.misconceptionCorrect + (action.ok ? 1 : 0) }
    case 'FOCUS': return { ...state, isFocus: action.value }
    case 'RESET': return clearLab()
    default: return state
  }
}

export function labReducer(state: Lab7State, action: Lab7Action): Lab7State { return reducer(state, action) }

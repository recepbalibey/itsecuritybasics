import type { Lab6Action, Lab6State } from './types'

export const LS_KEY = 'itsb-lab6'

export function initialState(): Lab6State {
  return {
    step: 1,
    unlocked: 1,
    completed: [],
    milestones: [],
    isFocus: false,
    complete: false,
    packetsCorrect: 0, packetsTotal: 0,
    rulesCorrect: 0, rulesTotal: 0,
    orderingCorrect: 0, orderingTotal: 0,
    statefulCorrect: 0, statefulTotal: 0,
    dmzCorrect: 0, dmzTotal: 0,
    idsCorrect: 0, idsTotal: 0,
    incidentCorrect: 0, incidentTotal: 0,
    challengeScore: 0, challengeMax: 0,
    defenseScore: 0, defenseMax: 0,
  }
}

function num(v: unknown): number { return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0 }
function clampStep(v: unknown): number { return typeof v === 'number' && v >= 1 && v <= 11 ? v : 1 }

export function loadLab(): Lab6State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const p = JSON.parse(raw) as Partial<Lab6State>
    return {
      step: clampStep(p.step), unlocked: clampStep(p.unlocked),
      completed: Array.isArray(p.completed) ? p.completed.filter(clampStep) : [],
      milestones: Array.isArray(p.milestones) ? p.milestones : [],
      isFocus: Boolean(p.isFocus), complete: Boolean(p.complete),
      packetsCorrect: num(p.packetsCorrect), packetsTotal: num(p.packetsTotal),
      rulesCorrect: num(p.rulesCorrect), rulesTotal: num(p.rulesTotal),
      orderingCorrect: num(p.orderingCorrect), orderingTotal: num(p.orderingTotal),
      statefulCorrect: num(p.statefulCorrect), statefulTotal: num(p.statefulTotal),
      dmzCorrect: num(p.dmzCorrect), dmzTotal: num(p.dmzTotal),
      idsCorrect: num(p.idsCorrect), idsTotal: num(p.idsTotal),
      incidentCorrect: num(p.incidentCorrect), incidentTotal: num(p.incidentTotal),
      challengeScore: num(p.challengeScore), challengeMax: num(p.challengeMax),
      defenseScore: num(p.defenseScore), defenseMax: num(p.defenseMax),
    }
  } catch { return initialState() }
}

export function saveLab(state: Lab6State) { try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch { /* */ } }
export function clearLab(): Lab6State { try { window.localStorage.removeItem(LS_KEY) } catch { /* */ }; return initialState() }

export function awardScore(state: Lab6State): number {
  const m = new Set(state.milestones)
  let s = 0
  if (m.has('packets-understood')) s += 10
  if (m.has('rules-configured')) s += 10
  if (m.has('ordering-mastered')) s += 10
  if (m.has('stateful-understood')) s += 10
  if (m.has('dmz-designed')) s += 10
  if (m.has('ids-understood')) s += 15
  if (m.has('incident-analyzed')) s += 15
  if (m.has('challenge-passed')) s += 10
  if (m.has('defense-planned')) s += 10
  if (m.has('investigation-complete')) s += 5
  return Math.min(100, s)
}

function reducer(state: Lab6State, action: Lab6Action): Lab6State {
  switch (action.type) {
    case 'GOTO':
      if (action.step < 1 || action.step > 11) return state
      if (action.step > state.unlocked) return state
      return { ...state, step: action.step }
    case 'COMPLETE_LAB': {
      const completed = state.completed.includes(action.step) ? state.completed : [...state.completed, action.step]
      const milestones = action.milestone === undefined || state.milestones.includes(action.milestone) ? state.milestones : [...state.milestones, action.milestone]
      const unlocked = Math.min(11, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 11
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(11, action.step + 1) }
    }
    case 'ADD_PACKET': return { ...state, packetsTotal: state.packetsTotal + 1, packetsCorrect: state.packetsCorrect + (action.ok ? 1 : 0) }
    case 'ADD_RULE': return { ...state, rulesTotal: state.rulesTotal + 1, rulesCorrect: state.rulesCorrect + (action.ok ? 1 : 0) }
    case 'ADD_ORDER': return { ...state, orderingTotal: state.orderingTotal + 1, orderingCorrect: state.orderingCorrect + (action.ok ? 1 : 0) }
    case 'ADD_STATEFUL': return { ...state, statefulTotal: state.statefulTotal + 1, statefulCorrect: state.statefulCorrect + (action.ok ? 1 : 0) }
    case 'ADD_DMZ': return { ...state, dmzTotal: state.dmzTotal + 1, dmzCorrect: state.dmzCorrect + (action.ok ? 1 : 0) }
    case 'ADD_IDS': return { ...state, idsTotal: state.idsTotal + 1, idsCorrect: state.idsCorrect + (action.ok ? 1 : 0) }
    case 'ADD_INCIDENT': return { ...state, incidentTotal: state.incidentTotal + 1, incidentCorrect: state.incidentCorrect + (action.ok ? 1 : 0) }
    case 'SET_CHALLENGE': return { ...state, challengeScore: action.score, challengeMax: action.max }
    case 'SET_DEFENSE': return { ...state, defenseScore: action.score, defenseMax: action.max }
    case 'FOCUS': return { ...state, isFocus: action.value }
    case 'RESET': return clearLab()
    default: return state
  }
}

export function labReducer(state: Lab6State, action: Lab6Action): Lab6State { return reducer(state, action) }
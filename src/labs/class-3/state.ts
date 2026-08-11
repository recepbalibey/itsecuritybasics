import type { Lab3Action, Lab3State } from './types'

export const LS_KEY = 'itsb-lab3'

export function initialState(): Lab3State {
  return {
    step: 1,
    unlocked: 1,
    completed: [],
    milestones: [],
    isFocus: false,
    complete: false,
    verdictsCorrect: 0,
    verdictsTotal: 0,
    checksPassed: 0,
    checksTotal: 0,
    chainsBuilt: 0,
    chainsAttempted: 0,
    hashesDone: 0,
    finalCorrect: 0,
    finalTotal: 0,
  }
}

export function loadLab(): Lab3State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<Lab3State>
    return {
      step: clampStep(parsed.step),
      unlocked: clampStep(parsed.unlocked),
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter(clampStep) : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      isFocus: Boolean(parsed.isFocus),
      complete: Boolean(parsed.complete),
      verdictsCorrect: num(parsed.verdictsCorrect),
      verdictsTotal: num(parsed.verdictsTotal),
      checksPassed: num(parsed.checksPassed),
      checksTotal: num(parsed.checksTotal),
      chainsBuilt: num(parsed.chainsBuilt),
      chainsAttempted: num(parsed.chainsAttempted),
      hashesDone: num(parsed.hashesDone),
      finalCorrect: num(parsed.finalCorrect),
      finalTotal: num(parsed.finalTotal),
    }
  } catch {
    return initialState()
  }
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0
}

function clampStep(v: unknown): number {
  return typeof v === 'number' && v >= 1 && v <= 11 ? v : 1
}

export function saveLab(state: Lab3State) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function clearLab(): Lab3State {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
  return initialState()
}

export function awardScore(state: Lab3State): number {
  const milestones = new Set(state.milestones)
  let score = 0
  if (milestones.has('key-distribution-understood')) score += 10
  if (milestones.has('certificate-explored')) score += 10
  if (milestones.has('chain-built')) score += 10
  if (milestones.has('chain-broken')) score += 10
  if (milestones.has('validation-mastered')) score += 10
  if (milestones.has('revocation-understood')) score += 10
  if (milestones.has('hash-observed')) score += 10
  if (milestones.has('integrity-understood')) score += 10
  if (milestones.has('collision-understood')) score += 10
  if (milestones.has('investigation-complete')) score += 10
  return score
}

function reducer(state: Lab3State, action: Lab3Action): Lab3State {
  switch (action.type) {
    case 'GOTO':
      if (action.step < 1 || action.step > 11) return state
      if (action.step > state.unlocked) return state
      return { ...state, step: action.step }
    case 'COMPLETE_LAB': {
      const completed = state.completed.includes(action.step)
        ? state.completed
        : [...state.completed, action.step]
      const milestones =
        action.milestone === undefined || state.milestones.includes(action.milestone)
          ? state.milestones
          : [...state.milestones, action.milestone]
      const unlocked = Math.min(11, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 11
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(11, action.step + 1) }
    }
    case 'SET_VERDICT':
      return { ...state, verdictsCorrect: action.correct, verdictsTotal: action.total }
    case 'ADD_CHECKS':
      return {
        ...state,
        checksPassed: state.checksPassed + action.passed,
        checksTotal: state.checksTotal + action.total,
      }
    case 'ADD_CHAIN':
      return {
        ...state,
        chainsAttempted: state.chainsAttempted + 1,
        chainsBuilt: state.chainsBuilt + (action.ok ? 1 : 0),
      }
    case 'ADD_HASH':
      return { ...state, hashesDone: state.hashesDone + 1 }
    case 'SET_FINAL':
      return { ...state, finalCorrect: action.correct, finalTotal: action.total }
    case 'FOCUS':
      return { ...state, isFocus: action.value }
    case 'RESET':
      return clearLab()
    default:
      return state
  }
}

export function labReducer(state: Lab3State, action: Lab3Action): Lab3State {
  return reducer(state, action)
}
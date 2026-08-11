import type { Lab2Action, Lab2State } from './types'

export const LS_KEY = 'itsb-lab2'

export function initialState(): Lab2State {
  return {
    step: 1,
    unlocked: 1,
    completed: [],
    milestones: [],
    challengeCorrect: 0,
    challengeTotal: 0,
    decisionCorrect: 0,
    isFocus: false,
    complete: false,
  }
}

export function loadLab(): Lab2State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<Lab2State>
    return {
      step: clampStep(parsed.step),
      unlocked: clampStep(parsed.unlocked),
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter(clampStep) : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      challengeCorrect: typeof parsed.challengeCorrect === 'number' ? parsed.challengeCorrect : 0,
      challengeTotal: typeof parsed.challengeTotal === 'number' ? parsed.challengeTotal : 0,
      decisionCorrect: typeof parsed.decisionCorrect === 'number' ? parsed.decisionCorrect : 0,
      isFocus: Boolean(parsed.isFocus),
      complete: Boolean(parsed.complete),
    }
  } catch {
    return initialState()
  }
}

function clampStep(v: unknown): number {
  return typeof v === 'number' && v >= 1 && v <= 12 ? v : 1
}

export function saveLab(state: Lab2State) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function clearLab(): Lab2State {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
  return initialState()
}

export function awardScore(state: Lab2State): number {
  const milestones = new Set(state.milestones)
  let score = 0
  if (milestones.has('cipher-broken')) score += 15
  if (milestones.has('aes-understood')) score += 15
  if (milestones.has('key-exchange-understood')) score += 15
  if (milestones.has('keys-understood')) score += 10
  if (milestones.has('hybrid-understood')) score += 10
  if (milestones.has('hash-understood')) score += 10
  if (milestones.has('signature-verified')) score += 10
  if (milestones.has('challenge-solved')) score += 10
  if (milestones.has('debrief-done')) score += 5
  return score
}

function reducer(state: Lab2State, action: Lab2Action): Lab2State {
  switch (action.type) {
    case 'GOTO':
      if (action.step < 1 || action.step > 12) return state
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
      const unlocked = Math.min(12, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 12
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(12, action.step + 1) }
    }
    case 'SET_CHALLENGE':
      return { ...state, challengeCorrect: action.correct, challengeTotal: action.total }
    case 'SET_DECISION':
      return { ...state, decisionCorrect: action.correct }
    case 'FOCUS':
      return { ...state, isFocus: action.value }
    case 'RESET':
      return clearLab()
    default:
      return state
  }
}

export function labReducer(state: Lab2State, action: Lab2Action): Lab2State {
  return reducer(state, action)
}
import type { Lab5Action, Lab5State } from './types'

export const LS_KEY = 'itsb-lab5'

export function initialState(): Lab5State {
  return {
    step: 1,
    unlocked: 1,
    completed: [],
    milestones: [],
    isFocus: false,
    complete: false,
    seIndicators: 0,
    seClassifiedCorrect: 0,
    seClassifiedTotal: 0,
    malwareCorrect: 0,
    malwareTotal: 0,
    behaviorCorrect: 0,
    behaviorTotal: 0,
    chainCorrect: 0,
    chainTotal: 0,
    defenseScore: 0,
    defenseMax: 0,
    responseCorrect: 0,
    responseTotal: 0,
    reflectionDone: false,
  }
}

export function loadLab(): Lab5State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<Lab5State>
    return {
      step: clampStep(parsed.step),
      unlocked: clampStep(parsed.unlocked),
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter(clampStep) : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      isFocus: Boolean(parsed.isFocus),
      complete: Boolean(parsed.complete),
      seIndicators: num(parsed.seIndicators),
      seClassifiedCorrect: num(parsed.seClassifiedCorrect),
      seClassifiedTotal: num(parsed.seClassifiedTotal),
      malwareCorrect: num(parsed.malwareCorrect),
      malwareTotal: num(parsed.malwareTotal),
      behaviorCorrect: num(parsed.behaviorCorrect),
      behaviorTotal: num(parsed.behaviorTotal),
      chainCorrect: num(parsed.chainCorrect),
      chainTotal: num(parsed.chainTotal),
      defenseScore: num(parsed.defenseScore),
      defenseMax: num(parsed.defenseMax),
      responseCorrect: num(parsed.responseCorrect),
      responseTotal: num(parsed.responseTotal),
      reflectionDone: Boolean(parsed.reflectionDone),
    }
  } catch {
    return initialState()
  }
}

function num(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0
}

function clampStep(v: unknown): number {
  return typeof v === 'number' && v >= 1 && v <= 9 ? v : 1
}

export function saveLab(state: Lab5State) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function clearLab(): Lab5State {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
  return initialState()
}

export function awardScore(state: Lab5State): number {
  const milestones = new Set(state.milestones)
  let score = 0
  if (milestones.has('se-found')) score += 10
  if (milestones.has('se-classified')) score += 10
  if (milestones.has('malware-classified')) score += 15
  if (milestones.has('behavior-analyzed')) score += 15
  if (milestones.has('chain-reconstructed')) score += 15
  if (milestones.has('defenses-placed')) score += 15
  if (milestones.has('response-correct')) score += 10
  if (milestones.has('investigation-complete')) score += 10
  return score
}

function reducer(state: Lab5State, action: Lab5Action): Lab5State {
  switch (action.type) {
    case 'GOTO':
      if (action.step < 1 || action.step > 9) return state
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
      const unlocked = Math.min(9, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 9
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(9, action.step + 1) }
    }
    case 'SET_INDICATORS':
      return { ...state, seIndicators: action.count }
    case 'ADD_SE_CLASSIFY':
      return {
        ...state,
        seClassifiedTotal: state.seClassifiedTotal + 1,
        seClassifiedCorrect: state.seClassifiedCorrect + (action.ok ? 1 : 0),
      }
    case 'ADD_MALWARE':
      return {
        ...state,
        malwareTotal: state.malwareTotal + 1,
        malwareCorrect: state.malwareCorrect + (action.ok ? 1 : 0),
      }
    case 'ADD_BEHAVIOR':
      return {
        ...state,
        behaviorTotal: state.behaviorTotal + 1,
        behaviorCorrect: state.behaviorCorrect + (action.ok ? 1 : 0),
      }
    case 'SET_CHAIN':
      return { ...state, chainCorrect: action.correct, chainTotal: action.total }
    case 'SET_DEFENSE':
      return { ...state, defenseScore: action.score, defenseMax: action.max }
    case 'ADD_RESPONSE':
      return {
        ...state,
        responseTotal: state.responseTotal + 1,
        responseCorrect: state.responseCorrect + (action.ok ? 1 : 0),
      }
    case 'SET_REFLECTION':
      return { ...state, reflectionDone: action.done }
    case 'FOCUS':
      return { ...state, isFocus: action.value }
    case 'RESET':
      return clearLab()
    default:
      return state
  }
}

export function labReducer(state: Lab5State, action: Lab5Action): Lab5State {
  return reducer(state, action)
}
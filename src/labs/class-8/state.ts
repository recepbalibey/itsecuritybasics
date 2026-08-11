import type { Lab8Action, Lab8State } from './types'
export const LS_KEY = 'itsb-lab8'

export function initialState(): Lab8State {
  return { step: 1, unlocked: 1, completed: [], milestones: [], isFocus: false, complete: false, exploredRoles: [], challengeCorrect: 0, challengeTotal: 0, assessment: null, reflectionChoice: '' }
}
function num(v: unknown): number { return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0 }
function clampStep(v: unknown): number { return typeof v === 'number' && v >= 1 && v <= 9 ? v : 1 }

export function loadLab(): Lab8State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const p = JSON.parse(raw) as Partial<Lab8State>
    return {
      step: clampStep(p.step), unlocked: clampStep(p.unlocked),
      completed: Array.isArray(p.completed) ? p.completed.filter(clampStep) : [],
      milestones: Array.isArray(p.milestones) ? p.milestones : [],
      isFocus: Boolean(p.isFocus), complete: Boolean(p.complete),
      exploredRoles: Array.isArray(p.exploredRoles) ? p.exploredRoles : [],
      challengeCorrect: num(p.challengeCorrect), challengeTotal: num(p.challengeTotal),
      assessment: p.assessment ?? null,
      reflectionChoice: typeof p.reflectionChoice === 'string' ? p.reflectionChoice : '',
    }
  } catch { return initialState() }
}

export function saveLab(state: Lab8State) { try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch { /* */ } }
export function clearLab(): Lab8State { try { window.localStorage.removeItem(LS_KEY) } catch { /* */ }; return initialState() }

export function awardScore(_state: Lab8State): number { return 100 }

function reducer(state: Lab8State, action: Lab8Action): Lab8State {
  switch (action.type) {
    case 'GOTO': if (action.step < 1 || action.step > 9) return state; if (action.step > state.unlocked) return state; return { ...state, step: action.step }
    case 'COMPLETE_LAB': {
      const completed = state.completed.includes(action.step) ? state.completed : [...state.completed, action.step]
      const milestones = action.milestone === undefined || state.milestones.includes(action.milestone) ? state.milestones : [...state.milestones, action.milestone]
      const unlocked = Math.min(9, Math.max(state.unlocked, action.step + 1))
      const complete = state.complete || action.step >= 9
      return { ...state, completed, milestones, unlocked, complete, step: Math.min(9, action.step + 1) }
    }
    case 'ADD_ROLE': return { ...state, exploredRoles: state.exploredRoles.includes(action.role) ? state.exploredRoles : [...state.exploredRoles, action.role] }
    case 'ADD_CHALLENGE': return { ...state, challengeTotal: state.challengeTotal + 1, challengeCorrect: state.challengeCorrect + (action.ok ? 1 : 0) }
    case 'SET_ASSESSMENT': return { ...state, assessment: action.result }
    case 'SET_REFLECTION': return { ...state, reflectionChoice: action.choice }
    case 'FOCUS': return { ...state, isFocus: action.value }
    case 'RESET': return clearLab()
    default: return state
  }
}
export function labReducer(state: Lab8State, action: Lab8Action): Lab8State { return reducer(state, action) }
import type { Lab4Action, Lab4State } from './types'

export const LS_KEY = 'itsb-lab4'

export function initialState(): Lab4State {
  return {
    step: 1,
    unlocked: 1,
    completed: [],
    milestones: [],
    isFocus: false,
    complete: false,
    pwAnalyzed: 0,
    rankCorrect: 0,
    rankTotal: 0,
    attackSims: 0,
    exposures: 0,
    managerUnique: 0,
    managerReuse: 0,
    mfaDecisionsCorrect: 0,
    mfaDecisionsTotal: 0,
    accessCorrect: 0,
    accessTotal: 0,
    pathsBlocked: 0,
    finalProtected: 0,
    finalTotal: 0,
    finalScore: 0,
    finalMax: 0,
    finalApproved: false,
  }
}

export function loadLab(): Lab4State {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<Lab4State>
    return {
      step: clampStep(parsed.step),
      unlocked: clampStep(parsed.unlocked),
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter(clampStep) : [],
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : [],
      isFocus: Boolean(parsed.isFocus),
      complete: Boolean(parsed.complete),
      pwAnalyzed: num(parsed.pwAnalyzed),
      rankCorrect: num(parsed.rankCorrect),
      rankTotal: num(parsed.rankTotal),
      attackSims: num(parsed.attackSims),
      exposures: num(parsed.exposures),
      managerUnique: num(parsed.managerUnique),
      managerReuse: num(parsed.managerReuse),
      mfaDecisionsCorrect: num(parsed.mfaDecisionsCorrect),
      mfaDecisionsTotal: num(parsed.mfaDecisionsTotal),
      accessCorrect: num(parsed.accessCorrect),
      accessTotal: num(parsed.accessTotal),
      pathsBlocked: num(parsed.pathsBlocked),
      finalProtected: num(parsed.finalProtected),
      finalTotal: num(parsed.finalTotal),
      finalScore: num(parsed.finalScore),
      finalMax: num(parsed.finalMax),
      finalApproved: Boolean(parsed.finalApproved),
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

export function saveLab(state: Lab4State) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function clearLab(): Lab4State {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
  return initialState()
}

export function awardScore(state: Lab4State): number {
  const milestones = new Set(state.milestones)
  let score = 0
  if (milestones.has('strength-understood')) score += 10
  if (milestones.has('attack-understood')) score += 10
  if (milestones.has('storage-understood')) score += 10
  if (milestones.has('salt-understood')) score += 10
  if (milestones.has('mfa-understood')) score += 10
  if (milestones.has('authz-understood')) score += 10
  if (milestones.has('access-understood')) score += 20
  if (milestones.has('blast-limited')) score += 20
  return score
}

function reducer(state: Lab4State, action: Lab4Action): Lab4State {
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
    case 'ADD_ANALYZE':
      return { ...state, pwAnalyzed: state.pwAnalyzed + 1 }
    case 'SET_RANK':
      return { ...state, rankCorrect: action.correct, rankTotal: action.total }
    case 'ADD_ATTACK':
      return { ...state, attackSims: state.attackSims + 1 }
    case 'SET_EXPOSURE':
      return { ...state, exposures: action.count }
    case 'SET_MANAGER':
      return { ...state, managerUnique: action.unique, managerReuse: action.reuse }
    case 'ADD_MFA':
      return {
        ...state,
        mfaDecisionsTotal: state.mfaDecisionsTotal + 1,
        mfaDecisionsCorrect: state.mfaDecisionsCorrect + (action.ok ? 1 : 0),
      }
    case 'ADD_ACCESS':
      return {
        ...state,
        accessTotal: state.accessTotal + 1,
        accessCorrect: state.accessCorrect + (action.ok ? 1 : 0),
      }
    case 'SET_FINAL':
      return {
        ...state,
        pathsBlocked: state.pathsBlocked + action.blocked,
        finalProtected: action.protected,
        finalTotal: action.total,
        finalScore: action.score,
        finalMax: action.max,
        finalApproved: action.approved,
      }
    case 'FOCUS':
      return { ...state, isFocus: action.value }
    case 'RESET':
      return clearLab()
    default:
      return state
  }
}

export function labReducer(state: Lab4State, action: Lab4Action): Lab4State {
  return reducer(state, action)
}
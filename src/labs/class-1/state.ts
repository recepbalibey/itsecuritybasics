import type {
  AttackRun,
  ControlId,
  DefensePlan,
  LabState,
  ObjectiveId,
  PersistenceId,
  PhishChoice,
  RearmChoice,
} from './types'

export type LabAction =
  | { type: 'GOTO'; step: number }
  | { type: 'ADD_RECON'; id: string }
  | { type: 'SET_PHISH'; phish: PhishChoice }
  | { type: 'SET_EXPLOIT'; value: boolean }
  | { type: 'SET_PERSISTENCE'; id: PersistenceId }
  | { type: 'SET_OBJECTIVE'; id: ObjectiveId }
  | { type: 'TOGGLE_CONTROL'; id: ControlId }
  | { type: 'RESET_CONTROLS' }
  | { type: 'RUN_ATTACK' }
  | { type: 'SET_AFTER_RUN'; run: AttackRun }
  | { type: 'SET_QUIZ'; q: number; a: number }
  | { type: 'COMPLETE' }
  | { type: 'FOCUS'; value: boolean }
  | { type: 'RESET' }

const defaultRearm: RearmChoice = {
  recon: ['website'],
  phish: { sender: 'itsupport', subject: 'calm', attachment: 'invoice' },
  exploit: true,
  persistence: 'startup',
  objective: 'steal',
}

export function initialState(): LabState {
  return {
    step: 1,
    phase: 'attacker',
    attackerPath: defaultRearm,
    defense: { enabled: [], totalCost: 0 },
    afterRun: null,
    quiz: {},
    complete: false,
    initialActivated: false,
    isFocus: false,
  }
}

const LS_KEY = 'itsb-lab1'

export function loadLab(): LabState {
  try {
    const raw = window.localStorage.getItem(LS_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as LabState
    const base = initialState()
    const path = parsed.attackerPath
    const def = parsed.defense
    return {
      ...base,
      ...parsed,
      attackerPath: {
        recon: path?.recon ?? base.attackerPath.recon,
        phish: path?.phish ?? base.attackerPath.phish,
        exploit: path?.exploit ?? base.attackerPath.exploit,
        persistence: path?.persistence ?? base.attackerPath.persistence,
        objective: path?.objective ?? base.attackerPath.objective,
      },
      defense: {
        enabled: def?.enabled ?? [],
        totalCost: def?.totalCost ?? 0,
      },
    }
  } catch {
    return initialState()
  }
}

export function saveLab(state: LabState) {
  try {
    window.localStorage.setItem(LS_KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function resetLab(): LabState {
  try {
    window.localStorage.removeItem(LS_KEY)
  } catch {
    /* ignore */
  }
  return initialState()
}

export function labReducer(state: LabState, action: LabAction): LabState {
  switch (action.type) {
    case 'GOTO':
      return { ...state, step: action.step }
    case 'ADD_RECON': {
      const recon = state.attackerPath.recon.includes(action.id)
        ? state.attackerPath.recon
        : [...state.attackerPath.recon, action.id]
      return {
        ...state,
        attackerPath: { ...state.attackerPath, recon },
      }
    }
    case 'SET_PHISH':
      return { ...state, attackerPath: { ...state.attackerPath, phish: action.phish } }
    case 'SET_EXPLOIT':
      return { ...state, attackerPath: { ...state.attackerPath, exploit: action.value } }
    case 'SET_PERSISTENCE':
      return { ...state, attackerPath: { ...state.attackerPath, persistence: action.id } }
    case 'SET_OBJECTIVE':
      return { ...state, attackerPath: { ...state.attackerPath, objective: action.id } }
    case 'TOGGLE_CONTROL': {
      const enabled = controlToggle(state.defense.enabled, action.id)
      return { ...state, defense: enabled }
    }
    case 'RESET_CONTROLS':
      return { ...state, defense: { enabled: [], totalCost: 0 } }
    case 'RUN_ATTACK':
      return { ...state, initialActivated: true }
    case 'SET_AFTER_RUN':
      return { ...state, afterRun: action.run }
    case 'SET_QUIZ':
      return { ...state, quiz: { ...state.quiz, [action.q]: action.a } }
    case 'COMPLETE':
      return { ...state, complete: true, step: 10 }
    case 'FOCUS':
      return { ...state, isFocus: action.value }
    case 'RESET':
      return resetLab()
    default:
      return state
  }
}

export function controlToggle(
  current: ControlId[],
  id: ControlId,
): DefensePlan {
  const isOn = current.includes(id)
  const enabled = isOn ? current.filter((c) => c !== id) : [...current, id]
  return { enabled, totalCost: 0 }
}

export function computeCost(enabled: ControlId[], costMap: Record<ControlId, number>) {
  return enabled.reduce((sum, id) => sum + (costMap[id] ?? 0), 0)
}
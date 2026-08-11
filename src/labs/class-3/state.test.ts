import { describe, expect, it } from 'vitest'
import type { Lab3State } from './types'
import { awardScore, clearLab, initialState, labReducer } from './state'

const base: Lab3State = initialState()

describe('initial state', () => {
  it('starts sealed and incomplete', () => {
    expect(base.step).toBe(1)
    expect(base.unlocked).toBe(1)
    expect(base.completed).toEqual([])
    expect(base.complete).toBe(false)
    expect(base.checksTotal).toBe(0)
  })
})

describe('GOTO gating', () => {
  it('moves within unlocked range and rejects locked jumps', () => {
    const s = labReducer({ ...base, unlocked: 3 }, { type: 'GOTO', step: 2 })
    expect(s.step).toBe(2)
    const locked = labReducer({ ...base, unlocked: 3 }, { type: 'GOTO', step: 4 })
    expect(locked.step).toBe(1)
  })
})

describe('COMPLETE_LAB unlocking (11 labs)', () => {
  it('records completion and advances unlocked one step', () => {
    const s = labReducer(base, { type: 'COMPLETE_LAB', step: 1, milestone: 'key-distribution-understood' })
    expect(s.completed).toEqual([1])
    expect(s.unlocked).toBe(2)
    expect(s.milestones).toEqual(['key-distribution-understood'])
  })

  it('rejects duplicate milestones', () => {
    let s = labReducer(base, { type: 'COMPLETE_LAB', step: 1, milestone: 'chain-built' })
    s = labReducer(s, { type: 'COMPLETE_LAB', step: 2 })
    s = labReducer(s, { type: 'COMPLETE_LAB', step: 3, milestone: 'chain-built' })
    expect(s.milestones).toEqual(['chain-built'])
  })

  it('completing lab 11 marks the class complete', () => {
    let s = base
    for (let step = 1; step <= 11; step++) s = labReducer(s, { type: 'COMPLETE_LAB', step })
    expect(s.complete).toBe(true)
    expect(s.unlocked).toBe(11)
    expect(s.completed).toHaveLength(11)
  })
})

describe('outcome counters', () => {
  it('accumulates chain attempts', () => {
    const s = labReducer(base, { type: 'ADD_CHAIN', ok: true })
    const s2 = labReducer(s, { type: 'ADD_CHAIN', ok: false })
    expect(s2.chainsBuilt).toBe(1)
    expect(s2.chainsAttempted).toBe(2)
  })

  it('accumulates validation checks and hash experiments', () => {
    const s = labReducer(base, { type: 'ADD_CHECKS', passed: 8, total: 12 })
    const s2 = labReducer(s, { type: 'ADD_HASH' })
    expect(s2.checksPassed).toBe(8)
    expect(s2.checksTotal).toBe(12)
    expect(s2.hashesDone).toBe(1)
  })

  it('stores verdict and final scores', () => {
    let s = labReducer(base, { type: 'SET_VERDICT', correct: 3, total: 4 })
    s = labReducer(s, { type: 'SET_FINAL', correct: 2, total: 3 })
    expect(s.verdictsCorrect).toBe(3)
    expect(s.finalCorrect).toBe(2)
  })
})

describe('awardScore', () => {
  it('reaches 100 with every milestone', () => {
    const state: Lab3State = {
      ...base,
      milestones: [
        'key-distribution-understood',
        'certificate-explored',
        'chain-built',
        'chain-broken',
        'validation-mastered',
        'revocation-understood',
        'hash-observed',
        'integrity-understood',
        'collision-understood',
        'investigation-complete',
      ],
    }
    expect(awardScore(state)).toBe(100)
  })

  it('is proportional', () => {
    const state: Lab3State = { ...base, milestones: ['hash-observed', 'collision-understood'] }
    expect(awardScore(state)).toBe(20)
  })
})

describe('RESET', () => {
  it('returns to the initial state and clears persistence', () => {
    const progressed = labReducer(base, { type: 'COMPLETE_LAB', step: 1 })
    const reset = labReducer(progressed, { type: 'RESET' })
    expect(reset).toEqual(initialState())
    expect(clearLab()).toEqual(initialState())
  })
})
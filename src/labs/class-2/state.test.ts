import { describe, expect, it } from 'vitest'
import type { Lab2State } from './types'
import {
  awardScore,
  clearLab,
  initialState,
  labReducer,
} from './state'

describe('initial state', () => {
  it('starts at step 1, sealed and incomplete', () => {
    const s = initialState()
    expect(s.step).toBe(1)
    expect(s.unlocked).toBe(1)
    expect(s.completed).toEqual([])
    expect(s.milestones).toEqual([])
    expect(s.complete).toBe(false)
  })
})

describe('GOTO gating', () => {
  const base: Lab2State = { ...initialState(), unlocked: 3 }

  it('moves freely within the unlocked range', () => {
    expect(labReducer(base, { type: 'GOTO', step: 2 }).step).toBe(2)
  })

  it('ignores jumps to locked labs', () => {
    expect(labReducer(base, { type: 'GOTO', step: 4 }).step).toBe(base.step)
  })

  it('ignores out-of-range steps', () => {
    expect(labReducer(base, { type: 'GOTO', step: 0 }).step).toBe(base.step)
    expect(labReducer(base, { type: 'GOTO', step: 13 }).step).toBe(base.step)
  })
})

describe('COMPLETE_LAB unlocks the chain', () => {
  it('records the lab and advances unlocked exactly one step', () => {
    const s = labReducer(initialState(), { type: 'COMPLETE_LAB', step: 1 })
    expect(s.completed).toEqual([1])
    expect(s.unlocked).toBe(2)
    expect(s.complete).toBe(false)
  })

  it('collects milestones without duplicates', () => {
    let s = labReducer(initialState(), {
      type: 'COMPLETE_LAB',
      step: 1,
      milestone: 'cipher-broken',
    })
    s = labReducer(s, { type: 'COMPLETE_LAB', step: 2 })
    s = labReducer(s, {
      type: 'COMPLETE_LAB',
      step: 3,
      milestone: 'cipher-broken',
    })
    expect(s.milestones).toEqual(['cipher-broken'])
  })

  it('completing the final lab flags the class as complete', () => {
    let s = initialState()
    for (let step = 1; step <= 12; step++) {
      s = labReducer(s, { type: 'COMPLETE_LAB', step })
    }
    expect(s.complete).toBe(true)
    expect(s.unlocked).toBe(12)
    expect(s.completed).toHaveLength(12)
  })

  it('cannot unlock beyond lab 12', () => {
    const s = labReducer(initialState(), { type: 'COMPLETE_LAB', step: 12 })
    expect(s.unlocked).toBe(12)
  })
})

describe('challenge and decision scores', () => {
  it('stores challenge score', () => {
    const s = labReducer(initialState(), { type: 'SET_CHALLENGE', correct: 4, total: 6 })
    expect(s.challengeCorrect).toBe(4)
    expect(s.challengeTotal).toBe(6)
  })

  it('stores decision score', () => {
    const s = labReducer(initialState(), { type: 'SET_DECISION', correct: 3 })
    expect(s.decisionCorrect).toBe(3)
  })

  it('toggles focus mode', () => {
    const on = labReducer(initialState(), { type: 'FOCUS', value: true })
    expect(on.isFocus).toBe(true)
  })
})

describe('awardScore', () => {
  it('scores every milestone at full value (100)', () => {
    const state: Lab2State = {
      ...initialState(),
      milestones: [
        'cipher-broken',
        'aes-understood',
        'key-exchange-understood',
        'keys-understood',
        'hybrid-understood',
        'hash-understood',
        'signature-verified',
        'challenge-solved',
        'debrief-done',
      ],
    }
    expect(awardScore(state)).toBe(100)
  })

  it('is proportional to milestones earned', () => {
    const state: Lab2State = {
      ...initialState(),
      milestones: ['cipher-broken', 'aes-understood'],
    }
    expect(awardScore(state)).toBe(30)
  })
})

describe('RESET', () => {
  it('returns to the initial state', () => {
    const progressed = labReducer(initialState(), { type: 'COMPLETE_LAB', step: 1 })
    const reset = labReducer(progressed, { type: 'RESET' })
    expect(reset).toEqual(initialState())
  })

  it('clears persisted state via clearLab', () => {
    const fresh = clearLab()
    expect(fresh).toEqual(initialState())
  })
})
import { describe, expect, it } from 'vitest'
import { checkSeAnswer, MANIPULATIONS } from './social'
import { checkMalwareAnswer, MALWARE_FAMILIES } from './malware'
import { checkChainOrder, correctOrder, CHAIN_ORDER } from './chain'
import { checkBehavior } from './behavior'
import { evaluateDefense, DEFENSE_CONTROLS, checkIrChoice } from './defense'

describe('social engineering engine', () => {
  it('accepts correct classification', () => {
    const r = checkSeAnswer('phishing', 'phishing')
    expect(r.correct).toBe(true)
  })

  it('rejects wrong classification with explanation', () => {
    const r = checkSeAnswer('smishing', 'vishing')
    expect(r.correct).toBe(false)
    expect(r.explanation).toContain('smishing')
  })

  it('has all manipulations defined', () => {
    expect(MANIPULATIONS.length).toBe(7)
  })
})

describe('malware classification engine', () => {
  it('accepts correct family match', () => {
    expect(checkMalwareAnswer('ransomware', 'ransomware').correct).toBe(true)
  })

  it('explains wrong answers', () => {
    expect(checkMalwareAnswer('trojan', 'botnet').correct).toBe(false)
  })

  it('has exactly 8 families', () => {
    expect(MALWARE_FAMILIES.length).toBe(8)
  })
})

describe('attack chain engine', () => {
  it('produces the canonical order', () => {
    expect(correctOrder()).toEqual(CHAIN_ORDER)
  })

  it('scores a perfect chain', () => {
    expect(checkChainOrder([...CHAIN_ORDER])).toEqual({
      correct: true,
      positions: Array(8).fill(true),
      correctCount: 8,
    })
  })

  it('detects misplaced stages', () => {
    const wrong = [...CHAIN_ORDER]
    ;[wrong[0], wrong[2]] = [wrong[2], wrong[0]]
    expect(checkChainOrder(wrong).correct).toBe(false)
    expect(checkChainOrder(wrong).correctCount).toBe(6)
  })
})

describe('behavior analysis engine', () => {
  it('accepts correct behavior label', () => {
    expect(checkBehavior('exfiltration', 'exfiltration').correct).toBe(true)
  })

  it('rejects wrong behavior', () => {
    expect(checkBehavior('persistence', 'encryption').correct).toBe(false)
  })
})

describe('defense evaluation engine', () => {
  it('rewards layered coverage', () => {
    const ev = evaluateDefense(['awareness', 'edr', 'backup'])
    expect(ev.coverage.early).toBe(1)
    expect(ev.coverage.mid).toBe(1)
    expect(ev.coverage.late).toBe(1)
    expect(ev.score).toBeGreaterThan(5)
  })

  it('empty selections score zero', () => {
    expect(evaluateDefense([]).score).toBe(0)
  })

  it('defense controls are categorized', () => {
    const ids = DEFENSE_CONTROLS.map((d) => d.id)
    expect(ids).toContain('edr')
    expect(ids).toContain('mfa')
    expect(ids).toContain('backup')
  })

  it('incident response checks the correct choice', () => {
    const q = { id: 'q1', prompt: 'test', options: ['a', 'b', 'c'], correctIndex: 2, explanation: 'explain' }
    expect(checkIrChoice(q, 2).correct).toBe(true)
    expect(checkIrChoice(q, 0).correct).toBe(false)
  })
})
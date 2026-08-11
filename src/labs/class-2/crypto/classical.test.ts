import { describe, expect, it } from 'vitest'
import {
  buildGrid,
  caesarApply,
  caesarBruteForce,
  caesarShift,
  cellPositions,
  substitutionApply,
  transposeApply,
  QWERTY,
} from './classical'

describe('caesar', () => {
  it('shifts a single letter and wraps around Z→A', () => {
    expect(caesarShift('A', 3)).toBe('D')
    expect(caesarShift('Z', 1)).toBe('A')
    expect(caesarShift('M', 0)).toBe('M')
  })

  it('leaves non-letters untouched', () => {
    expect(caesarApply('hello, world!', 3)).toBe('KHOOR, ZRUOG!')
  })

  it('round-trips: decrypt with negative shift recovers the plaintext', () => {
    const plain = 'THE QUICK BROWN FOX'
    for (const s of [1, 3, 7, 13, 25]) {
      expect(caesarApply(caesarApply(plain, s), -s)).toBe(plain)
    }
  })

  it('is a bijection on the alphabet', () => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for (const s of [1, 5, 20]) {
      expect(caesarApply(alphabet, s)).not.toBe(alphabet)
    }
  })

  it('enumerates all 26 shifts', () => {
    const results = caesarBruteForce('LIPPS')
    expect(results).toHaveLength(26)
    // LIPPS is HELLO shifted +4; brute force applies -s, so s=4 recovers it.
    const shift4 = results.find((r) => r.shift === 4)
    expect(shift4?.text).toBe('HELLO')
  })

  it('always finds a recognisable shift for a shifted plaintext', () => {
    const enc = caesarApply('ATTACK AT DAWN', 4)
    const found = caesarBruteForce(enc).find((r) => r.text.includes('ATTACK'))
    expect(found?.shift).toBe(4)
  })
})

describe('substitution', () => {
  it('encrypts against a mapping', () => {
    expect(substitutionApply('HELLO', QWERTY, 'encrypt')).toBe('ITSSG')
  })

  it('round-trips: decrypt(encrypt(x)) for a full mapping', () => {
    const enc = substitutionApply('THE MESSAGE', QWERTY, 'encrypt')
    const dec = substitutionApply(enc, QWERTY, 'decrypt')
    expect(dec).toBe('THE MESSAGE')
  })

  it('is stable for the identity mapping', () => {
    const enc = substitutionApply('HELLO', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'encrypt')
    expect(enc).toBe('HELLO')
  })

  it('maps letters beyond a short mapping to the “_” placeholder', () => {
    expect(substitutionApply('XY', 'ABCDE', 'encrypt')).toBe('__')
  })
})

describe('transposition', () => {
  it('round-trips: decrypt(encrypt(x)) with the same width recovers the plaintext', () => {
    const samples = ['HELLOWORLD', 'ATTACKATDAWN', 'WHENINTHECOURSEOFHUMANEVENTS']
    for (const text of samples) {
      for (const w of [2, 3, 4, 7]) {
        const enc = transposeApply(text, w, 'encrypt')
        const dec = transposeApply(enc, w, 'decrypt')
        expect(dec).toBe(text)
      }
    }
  })

  it('produces a different ordering from the plaintext', () => {
    const plain = 'ABCDEFGHIJKL' // length is a multiple of 3, no padding
    const enc = transposeApply(plain, 3, 'encrypt')
    expect(enc).not.toBe(plain)
    expect(enc).toHaveLength(plain.length)
  })

  it('strips non-letters before the grid', () => {
    const enc = transposeApply('HELLO WORLD', 4, 'encrypt')
    expect(enc).not.toContain(' ')
  })

  it('decrypt pads with X and trims the fill', () => {
    const enc = transposeApply('MESSAGE', 4, 'encrypt')
    const dec = transposeApply(enc, 4, 'decrypt')
    expect(dec).toBe('MESSAGE')
  })
})

describe('transposition grid visuals', () => {
  it('builds a grid of width columns', () => {
    const grid = buildGrid('HELLO', 3)
    expect(grid).toHaveLength(2)
    expect(grid[0]).toEqual(['H', 'E', 'L'])
    expect(grid[1]).toEqual(['L', 'O', ''])
  })

  it('cellPositions describe fill order row by row', () => {
    const text = 'ABCDEFGH'
    const positions = cellPositions(text, 3)
    expect(positions).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 0 },
      { row: 2, col: 1 },
    ])
  })
})
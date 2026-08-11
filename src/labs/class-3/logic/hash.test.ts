import { describe, expect, it } from 'vitest'
import {
  changedBits,
  changedBytes,
  findToyCollision,
  sha256,
  sha512,
  toyHash8,
} from './hash'

describe('SHA-256', () => {
  it('matches the published test vector for "abc"', async () => {
    expect(await sha256('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('is deterministic and sensitive to input', async () => {
    expect(await sha256('hello')).toBe(await sha256('hello'))
    expect(await sha256('Hello, World!')).not.toBe(await sha256('Hello, world!'))
  })

  it('emits 64 lowercase hex characters', async () => {
    expect(await sha256('anything')).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('SHA-512', () => {
  it('matches the published test vector for "abc"', async () => {
    expect(await sha512('abc')).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2' +
        '192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    )
  })

  it('emits 128 lowercase hex characters', async () => {
    expect(await sha512('anything')).toMatch(/^[0-9a-f]{128}$/)
  })

  it('differs between nearby inputs', async () => {
    expect(await sha512('a')).not.toBe(await sha512('b'))
  })
})

describe('avalanche measurement', () => {
  it('counts changed bytes between digests', async () => {
    const a = await sha256('Hello, World!')
    const b = await sha256('Hello, world!')
    expect(changedBytes(a, b)).toBeGreaterThan(0)
    expect(changedBytes(a, a)).toBe(0)
  })

  it('changes roughly half the bits (real data, not faked)', async () => {
    const a = await sha256('Hello, World!')
    const b = await sha256('Hello, world!')
    const bits = changedBits(a, b)
    expect(bits).toBeGreaterThan(100)
    expect(bits).toBeLessThan(156)
  })
})

describe('toy 8-bit hash (educational only)', () => {
  it('is deterministic and fits in one byte', () => {
    expect(toyHash8('hello')).toBe(toyHash8('hello'))
    expect(toyHash8('hello')).toMatch(/^[0-9A-F]{2}$/)
    expect(parseInt(toyHash8('x'), 16)).toBeLessThanOrEqual(255)
  })

  it('collides within a small search space', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 500; i++) seen.add(toyHash8(String(i)))
    expect(seen.size).toBeLessThan(500)
  })

  it('finds a genuine collision pair', () => {
    const pair = findToyCollision('PAYMENT')
    expect(pair.a).not.toBe(pair.b)
    expect(toyHash8(pair.a)).toBe(pair.hash)
    expect(toyHash8(pair.b)).toBe(pair.hash)
  })
})
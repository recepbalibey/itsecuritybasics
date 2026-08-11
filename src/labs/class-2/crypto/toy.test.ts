import { describe, expect, it } from 'vitest'
import {
  findToyCollision,
  gcd,
  modInverse,
  modPow,
  toyDiffieHellman,
  toyHash,
  toyRsaDecrypt,
  toyRsaEncrypt,
  toyRsaGenerate,
} from './toy'

describe('number theory helpers', () => {
  it('computes gcd', () => {
    expect(gcd(12, 8)).toBe(4)
    expect(gcd(5, 11)).toBe(1)
    expect(gcd(0, 7)).toBe(7)
  })

  it('computes modular inverses', () => {
    expect(modInverse(3, 40)).toBe(27)
    expect((3 * 27) % 40).toBe(1)
    expect(modInverse(1, 7)).toBe(1)
  })

  it('computes modular exponentiation', () => {
    expect(modPow(2, 10, 1000)).toBe(24)
    expect(modPow(7, 2, 100)).toBe(49)
    expect(modPow(5, 0, 100)).toBe(1)
  })
})

describe('toy RSA', () => {
  it('derives a key pair from p=5 q=11', () => {
    const keys = toyRsaGenerate(5, 11)
    expect(keys).not.toBeNull()
    expect(keys!.n).toBe(55)
    expect(keys!.phi).toBe(40)
    expect(keys!.e).toBe(3)
    expect(keys!.d).toBe(27)
    expect(keys!.publicKey).toBe('(3, 55)')
    expect(keys!.privateKey).toBe('(27, 55)')
  })

  it('rejects invalid primes', () => {
    expect(toyRsaGenerate(1, 5)).toBeNull()
    expect(toyRsaGenerate(5, 5)).toBeNull()
    expect(toyRsaGenerate(3, 7)).toBeNull() // e=3 shares a factor with phi=12
  })

  it('round-trips a message smaller than n', () => {
    const keys = toyRsaGenerate(5, 11)!
    for (const m of [2, 7, 9, 31, 41]) {
      const c = toyRsaEncrypt(m, keys.e, keys.n)
      const back = toyRsaDecrypt(c, keys.d, keys.n)
      expect(back).toBe(m)
    }
  })

  it('uses public/private keys asymmetrically', () => {
    const keys = toyRsaGenerate(5, 11)!
    const c = toyRsaEncrypt(9, keys.e, keys.n)
    expect(toyRsaDecrypt(c, keys.e, keys.n)).not.toBe(9)
  })
})

describe('toy Diffie–Hellman', () => {
  it('agrees on a shared secret both parties compute', () => {
    const dh = toyDiffieHellman(23, 5, 6, 15)
    const sa = modPow(dh.B, dh.a, dh.p)
    const sb = modPow(dh.A, dh.b, dh.p)
    expect(sa).toBe(sb)
    expect(dh.shared).toBe(sa)
    expect(dh.shared).toBe(modPow(5, 6 * 15, 23))
  })

  it('keeps the private exponents out of the exchange', () => {
    const dh = toyDiffieHellman(23, 5, 6, 15)
    // Eve can observe A and B but not a or b.
    expect(dh.A).not.toBe(dh.a)
    expect(dh.B).not.toBe(dh.b)
    expect(dh.A).toBe(modPow(5, 6, 23))
    expect(dh.B).toBe(modPow(5, 15, 23))
  })

  it('produces different shared secrets for different private exponents', () => {
    const dh1 = toyDiffieHellman(23, 5, 3, 9)
    const dh2 = toyDiffieHellman(23, 5, 4, 10)
    expect(dh1.shared).not.toBe(dh2.shared)
  })
})

describe('toy 8-bit hash', () => {
  it('is deterministic and returns two uppercase hex chars', () => {
    expect(toyHash('hello')).toBe(toyHash('hello'))
    expect(toyHash('hello')).toMatch(/^[0-9A-F]{2}$/)
  })

  it('fits in 8 bits (max value 255)', () => {
    expect(parseInt(toyHash('novectech'), 16)).toBeLessThanOrEqual(255)
  })

  it('maps different inputs to the same value (small range)', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 500; i++) {
      seen.add(toyHash(String(i)))
    }
    expect(seen.size).toBeLessThan(500)
  })
})

describe('toy collision finder', () => {
  it('finds two different messages sharing a digest', () => {
    const pair = findToyCollision('SECRET')
    expect(pair.a).not.toBe(pair.b)
    expect(toyHash(pair.a)).toBe(pair.hash)
    expect(toyHash(pair.b)).toBe(pair.hash)
  })
})
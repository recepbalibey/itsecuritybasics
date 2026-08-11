/** Toy RSA , educational only, NOT secure. Tiny numbers to show the idea. */

export interface ToyRsaKeys {
  p: number
  q: number
  n: number
  phi: number
  e: number
  d: number
  publicKey: string
  privateKey: string
}

export function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

export function modInverse(a: number, m: number): number {
  let [oldR, r] = [a, m]
  let [oldS, s] = [1, 0]
  while (r !== 0) {
    const q = Math.floor(oldR / r)
    ;[oldR, r] = [r, oldR - q * r]
    ;[oldS, s] = [s, oldS - q * s]
  }
  return ((oldS % m) + m) % m
}

export function modPow(base: number, exp: number, mod: number): number {
  let result = 1
  let b = ((base % mod) + mod) % mod
  let e = exp
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod
    b = (b * b) % mod
    e = Math.floor(e / 2)
  }
  return result
}

export function toyRsaGenerate(p: number, q: number, e = 3): ToyRsaKeys | null {
  if (p <= 1 || q <= 1 || p === q) return null
  const n = p * q
  const phi = (p - 1) * (q - 1)
  if (gcd(e, phi) !== 1 || e >= phi) return null
  const d = modInverse(e, phi)
  return { p, q, n, phi, e, d, publicKey: `(${e}, ${n})`, privateKey: `(${d}, ${n})` }
}

export function toyRsaEncrypt(m: number, e: number, n: number): number {
  return modPow(m, e, n)
}

export function toyRsaDecrypt(c: number, d: number, n: number): number {
  return modPow(c, d, n)
}

/** Toy Diffie-Hellman , educational only, tiny numbers. */
export interface ToyDhResult {
  p: number
  g: number
  a: number
  b: number
  A: number
  B: number
  shared: number
}

export function toyDiffieHellman(p: number, g: number, a: number, b: number): ToyDhResult {
  const A = modPow(g, a, p)
  const B = modPow(g, b, p)
  const sA = modPow(B, a, p)
  const sB = modPow(A, b, p)
  return { p, g, a, b, A, B, shared: sA === sB ? sA : -1 }
}

/** Toy 8-bit hash , intentionally tiny to make collisions findable. Educational only. */
export function toyHash(input: string): string {
  let h = 0x811c9dc5
  const data = String(input)
  for (let i = 0; i < data.length; i++) {
    h ^= data.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
    h >>>= 0
  }
  return (h & 0xff).toString(16).padStart(2, '0').toUpperCase()
}

export interface ToyCollisionPair {
  a: string
  b: string
  hash: string
}

/** Search a short suffix space for two different messages with the same toy hash. */
export function findToyCollision(base: string, maxTries = 3000): ToyCollisionPair {
  const seen = new Map<string, string>()
  for (let i = 1; i <= maxTries; i++) {
    const msg = `${base || 'MESSAGE'}${i}`
    const h = toyHash(msg)
    const other = seen.get(h)
    if (other !== undefined && other !== msg) {
      return { a: other, b: msg, hash: h }
    }
    seen.set(h, msg)
  }
  throw new Error('toy collision search did not converge')
}
/* Toy RSA key pairs for the "fake key" lab (SIMULATED , tiny primes).

   The math is real modular exponentiation, but the moduli are minutes-long
   for a computer to factor and the keys are explicitly labeled as toys in
   the UI. The lesson , a key proves possession of a secret, not an
   identity , holds for real systems too. */

export interface ToyKeyPair {
  name: string
  n: bigint
  e: bigint
  d: bigint
  hidden: boolean
}

function gcd(a: bigint, b: bigint): bigint {
  while (b) {
    ;[a, b] = [b, a % b]
  }
  return a
}

function modInverse(a: bigint, m: bigint): bigint {
  let [oldR, r] = [a % m, m]
  let [oldS, s] = [1n, 0n]
  while (r !== 0n) {
    const q = oldR / r
    ;[oldR, r] = [r, oldR - q * r]
    ;[oldS, s] = [s, oldS - q * s]
  }
  if (oldR !== 1n) throw new Error('no modular inverse')
  return ((oldS % m) + m) % m
}

/** Build an n,e,d triple from two small primes. */
export function toyKeyPair(name: string, p: bigint, q: bigint, e = 3n): ToyKeyPair {
  const n = p * q
  const lam = (p - 1n) * (q - 1n) / gcd(p - 1n, q - 1n)
  if (gcd(e, lam) !== 1n) throw new Error('e not coprime with lambda')
  const d = modInverse(e, lam)
  return { name, n, e, d, hidden: true }
}

/** Encrypt a numeric token under the public part (n, e). */
export function toyEncrypt(token: number, key: ToyKeyPair): string {
  const m = BigInt(token % Number(key.n))
  return (m ** key.e % key.n).toString()
}

/** Decrypt a ciphertext with the private part (n, d). */
export function toyDecrypt(ciphertext: string, key: ToyKeyPair): string {
  return (BigInt(ciphertext) ** key.d % key.n).toString()
}

/** The genuine server key (owns "K"). */
export function serverKey(): ToyKeyPair {
  return toyKeyPair('server', 61n, 97n, 7n)
}

/** The key Eve planted (looks like a server key, is hers). */
export function eveKey(): ToyKeyPair {
  return toyKeyPair('eve', 73n, 89n, 17n)
}
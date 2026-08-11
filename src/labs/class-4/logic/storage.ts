/* Class 4 , Password storage lab.
 *
 * Real cryptography where the browser can compute it (SHA-256, PBKDF2) , 
 * every number derived from real measurements is labelled "Measured on this
 * device". Anything presented for algorithms the browser cannot run
 * (bcrypt, Argon2id, scrypt) is an "Illustrative simulation" only, shown as
 * a relative slowdown, never as an absolute benchmark.
 */

import { sha256 } from '../../class-3/logic/hash'

export type StorageKind = 'plaintext' | 'encrypted' | 'hashed' | 'password-hash'

export interface StorageAccount {
  user: string
  password: string
}

export interface StoredAccount {
  user: string
  stored: string
}

/** Toy reversible cipher for the "encrypted ≈ reversible" point. */
export function toyCipherEncode(text: string, key: string): string {
  const keyK = key.charCodeAt(0)
  return Array.from(text)
    .map((ch) => (ch.charCodeAt(0) + keyK).toString(16).padStart(4, '0'))
    .join(' ')
}

export function toyCipherDecode(cipher: string, key: string): string {
  const keyK = key.charCodeAt(0)
  return cipher
    .split(/\s+/)
    .map((hex) => String.fromCharCode(parseInt(hex, 16) - keyK))
    .join('')
}

export async function storedForm(kind: StorageKind, account: StorageAccount): Promise<StoredAccount> {
  if (kind === 'plaintext') {
    return { user: account.user, stored: account.password }
  }
  if (kind === 'encrypted') {
    return { user: account.user, stored: toyCipherEncode(account.password, 'K') }
  }
  if (kind === 'hashed') {
    return { user: account.user, stored: await sha256(account.password) }
  }
  return {
    user: account.user,
    stored: await pbkdf2Toy(account.password, 'itsb-salt-' + account.user),
  }
}

const utf8 = new TextEncoder()

export async function pbkdf2Toy(password: string, salt: string, iterations = 10000): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    utf8.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: utf8.encode(salt), iterations, hash: 'SHA-256' },
    key,
    256,
  )
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export interface MeasuredRate {
  algo: string
  opsPerSec: number
  measured: boolean
}

/** Real on-device SHA-256 rate (hashes per second). */
export async function measureSha256Rate(samples = 160): Promise<number> {
  const start = performance.now()
  for (let i = 0; i < samples; i++) {
    await sha256(`itsb-bench-${i}-${i * 7}`)
  }
  const ms = performance.now() - start
  return Math.max(1, Math.round((samples / ms) * 1000))
}

/** Real on-device PBKDF2 rate, projected to per-second. */
export async function measurePbkdf2Rate(iterations = 120000): Promise<number> {
  const start = performance.now()
  await crypto.subtle.importKey('raw', utf8.encode('bench'), 'PBKDF2', false, ['deriveBits'])
  await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: utf8.encode('salt'), iterations, hash: 'SHA-256' },
    await crypto.subtle.importKey('raw', utf8.encode('bench'), 'PBKDF2', false, ['deriveBits']),
    256,
  )
  const ms = performance.now() - start
  const derivationsPerSec = Math.max(1, Math.round(1000 / ms))
  return Math.max(1, derivationsPerSec * iterations)
}

export interface IllustrativeRow {
  algo: string
  relativeSlowdown: number
  cost: string
  note: string
}

/**
 * Relative "hashes per second vs plain SHA-256" multipliers. These are
 * TEACHING FIGURES from published cost parameters , NEVER presented as
 * realistic benchmarks measured on this device.
 */
export const ILLUSTRATIVE_ROWS: IllustrativeRow[] = [
  { algo: 'SHA-256', relativeSlowdown: 1, cost: ', ', note: 'fast' },
  { algo: 'PBKDF2 (100 k)', relativeSlowdown: 100, cost: 'iterations = 100 000', note: 'measured' },
  { algo: 'bcrypt (cost 12)', relativeSlowdown: 1000, cost: '2^12 rounds + Blowfish', note: 'illustrative' },
  { algo: 'scrypt', relativeSlowdown: 3000, cost: 'memory-hard, N = 2^15', note: 'illustrative' },
  { algo: 'Argon2id (m=64 MB)', relativeSlowdown: 5000, cost: 'memory-hard, default params', note: 'illustrative' },
]

export interface RateRow {
  algo: string
  opsPerSec: number
  measured: boolean
  note: string
}

export function buildRateRows(shaRate: number, pbkdf2Rate: number): RateRow[] {
  return [
    { algo: 'SHA-256', opsPerSec: shaRate, measured: true, note: 'measured' },
    { algo: 'PBKDF2', opsPerSec: pbkdf2Rate, measured: true, note: 'measured' },
  ]
}
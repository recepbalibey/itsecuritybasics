/* Class 4 , Salting, pepper and password-manager toy experiments.
 *
 * Salts/pepper hashing uses real SHA-256 (Web Crypto) so the effect is real:
 * identical password → identical digest without salt, different digests with
 * salt. The rainbow lookup is a toy against a tiny synthetic dictionary.
 */

import { sha256 } from '../../class-3/logic/hash'

export interface SaltedRow {
  user: string
  password: string
  salt: string
  digest: string
}

export async function saltRows(rows: { user: string; password: string; salt: string }[], useSalt: boolean): Promise<SaltedRow[]> {
  const out: SaltedRow[] = []
  for (const r of rows) {
    const digest = useSalt ? await sha256(r.salt + r.password) : await sha256(r.password)
    out.push({ user: r.user, password: r.password, salt: r.salt, digest })
  }
  return out
}

/* ---- Toy rainbow table ---- */

export type SaltMode = 'none' | 'single' | 'per-user'

export interface RainbowWord {
  word: string
  salt: string
}

export const RAINBOW_WORDS: RainbowWord[] = [
  { word: 'password', salt: 'a7' },
  { word: '123456', salt: 'k2' },
  { word: 'letmein', salt: '9f' },
  { word: 'qwerty', salt: '5c' },
]

export interface RainbowRow {
  word: string
  tableValue: string
  storedValue: string
  match: boolean
}

/**
 * Rows comparing the attacker's precomputed table against one stored digest.
 * mode none → table built over hash(word); single → hash(salt + word) with the
 * victim's salt; per-user → the compiler re-salts, so the precomputed single
 * table never matches.
 */
export async function rainbowRows(mode: SaltMode, victimSalt: string): Promise<RainbowRow[]> {
  const rows: RainbowRow[] = []
  for (const { word } of RAINBOW_WORDS) {
    const tableValue = await sha256(word)
    const storedInput = mode === 'none' ? word : `${victimSalt}${word}`
    const storedValue = await sha256(storedInput)
    rows.push({ word, tableValue, storedValue, match: tableValue === storedValue })
  }
  return rows
}

export const VICTIM_SALT = 'd3'

/* ---- Pepper vs salt ---- */

export async function pepperCompare(password: string, salt: string, pepper: string) {
  const withoutPepper = await sha256(salt + password)
  const withPepper = await sha256(salt + pepper + password)
  return { withoutPepper, withPepper, differs: withoutPepper !== withPepper }
}

/** Fixed fictional pepper: a secret kept OUT of the database. */
export const PEPPER = 'N7vX!wQ'

/* ---- Password manager experiment ---- */

export interface ManagerService {
  id: string
  label: string
  password: string
}

export const MANAGER_SERVICES_INITIAL: ManagerService[] = [
  { id: 'university', label: 'University', password: 'Nova1998!' },
  { id: 'email', label: 'Email', password: 'Nova1998!' },
  { id: 'shopping', label: 'Shopping', password: 'Nova1998!' },
  { id: 'gaming', label: 'Gaming', password: 'Nova1998!' },
  { id: 'cloud', label: 'Cloud', password: 'Nova1998!' },
  { id: 'banking', label: 'Banking', password: 'Nova1998!' },
]

/** Deterministic 12-character generator for an 86-symbol pool. */
export function generateServicePassword(serviceId: string, index: number): string {
  const pool = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  let seed = 0
  const basis = `${serviceId}-${index}`
  for (let i = 0; i < basis.length; i++) seed = (seed * 31 + basis.charCodeAt(i)) >>> 0
  let pw = ''
  let s = seed
  for (let i = 0; i < 12; i++) {
    s = (s * 1103515245 + 12345) >>> 0
    const bit = s >>> 16
    pw += pool[bit % pool.length]
  }
  return pw
}

export function managerStats(services: ManagerService[]): { unique: number; reuse: number; total: number } {
  const distinct = new Set(services.map((s) => s.password)).size
  const reuse = services.length - distinct
  return { unique: distinct, reuse, total: services.length }
}

export function managerRegenerated(services: ManagerService[]): ManagerService[] {
  return services.map((s, i) => ({ ...s, password: generateServicePassword(s.id, i) }))
}
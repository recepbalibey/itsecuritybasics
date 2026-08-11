/* Class 4 , Password attack simulations.
 *
 * All attacks are CONCEPTUAL SIMULATIONS against synthetic local datasets.
 * They never touch real credentials, real networks or real services.
 * Every result is deterministic for a given seed.
 */

export type AttackStrategy = 'dictionary' | 'bruteforce' | 'stuffing' | 'spraying'

export interface AttackTrial {
  attempt: number
  guess: string
}

export interface AttackResult {
  strategy: AttackStrategy
  attempts: number
  found: boolean
  matched: string
  capped: boolean
  trials: AttackTrial[]
  hint: string
}

const WORDLIST = [
  'summer',
  'holiday',
  'guitar',
  'student',
  'novatech',
  'semester',
  'starlight',
  'bluesky',
  'raspberry',
  'mountain',
  'guitar123',
  'jasmine',
]

const MUTATIONS = ['', '1', '123', '!', '2024', '2025', '@1']

function buildWordlist(): string[] {
  const out: string[] = [...WORDLIST]
  for (const w of WORDLIST) {
    for (const m of MUTATIONS) out.push(`${w}${m}`)
  }
  return out
}

const MUTATED = buildWordlist()

/* The fictional target password used across the strategy demos. */
export const TARGET = 'mountain!'
export const TARGET_USER = 'j.doe'

export function dictionaryAttack(): AttackResult {
  const idx = MUTATED.indexOf(TARGET)
  const matched = MUTATED.slice(0, idx + 1).pop()!
  return {
    strategy: 'dictionary',
    attempts: idx + 1,
    found: true,
    matched,
    capped: false,
    trials: sampleTrials(MUTATED.slice(0, idx + 1), idx + 1),
    hint: 'dictionary',
  }
}

export function bruteForceAttack(): AttackResult {
  const charset = 'abcdefghijklmnopqrstuvwxyz0123456789!@#'
  const cap = 40000
  let attempts = 0
  let found = ''
  let target = TARGET
  if (target.length > 5) target = target.slice(0, 5) // toy keyspace cap
  const run = (len: number, prefix: string): boolean => {
    if (found) return true
    if (prefix.length === len) {
      attempts += 1
      if (attempts > cap) return true
      if (prefix === target) {
        found = prefix
        return true
      }
      return false
    }
    for (const c of charset) {
      if (run(len, prefix + c)) return true
    }
    return false
  }
  for (let len = 1; len <= target.length; len += 1) {
    if (run(len, '')) break
  }
  const capped = attempts > cap
  const matched = found || target
  return {
    strategy: 'bruteforce',
    attempts: capped ? cap : attempts,
    found: !!found && !capped,
    matched,
    capped,
    trials: capped ? sampleTrials(Array(9).fill(''), 9) : sampleTrials([matched], 1),
    hint: 'bruteforce',
  }
}

/** Credential stuffing: a leaked pair for the same username matches. */
export function stuffingAttack(): AttackResult {
  const leakedPair = { user: TARGET_USER, password: 'summer2023' }
  const reusedForTarget = { user: TARGET_USER, password: leakedPair.password }
  const trials: AttackTrial[] = [
    { attempt: 1, guess: `${leakedPair.user}:${leakedPair.password}` },
    { attempt: 2, guess: `${reusedForTarget.user}:${reusedForTarget.password}` },
  ]
  return {
    strategy: 'stuffing',
    attempts: 2,
    found: true,
    matched: reusedForTarget.password,
    capped: false,
    trials,
    hint: 'stuffing',
  }
}

/** Password spraying: a small list of common passwords across many accounts. */
export function sprayingAttack(): AttackResult {
  const spray = ['Password1', 'Summer2025', 'Nova2025']
  const accounts = ['a.garcia', 'm.lee', 'r.patel', 'j.doe', 's.okafor']
  const targetPassword = spray[2]
  const targetIndex = accounts.indexOf(TARGET_USER)
  const attempts = accounts.length * spray.length
  const trials: AttackTrial[] = [
    { attempt: 1, guess: `${accounts[0]} / ${spray[0]}` },
    { attempt: Math.floor(attempts / 2), guess: `${accounts[2]} / ${spray[1]}` },
    { attempt: targetIndex * spray.length + spray.length, guess: `${TARGET_USER} / ${targetPassword}` },
  ].filter((t) => t.attempt <= attempts)
  return {
    strategy: 'spraying',
    attempts,
    found: true,
    matched: targetPassword,
    capped: false,
    trials,
    hint: 'spraying',
  }
}

export function runAttack(strategy: AttackStrategy): AttackResult {
  switch (strategy) {
    case 'dictionary':
      return dictionaryAttack()
    case 'bruteforce':
      return bruteForceAttack()
    case 'stuffing':
      return stuffingAttack()
    case 'spraying':
      return sprayingAttack()
  }
}

function sampleTrials(list: string[], total: number): AttackTrial[] {
  if (list.length <= 1) return [{ attempt: 1, guess: list[0] }]
  const step = Math.max(1, Math.floor(total / Math.min(list.length, 9)))
  const out: AttackTrial[] = []
  let i = 0
  while (i < list.length && out.length < 9) {
    out.push({ attempt: Math.min(total, i + 1), guess: list[i] })
    i += step
  }
  const last = list[list.length - 1]
  if (out[out.length - 1]?.guess !== last) out.push({ attempt: total, guess: last })
  return out.slice(0, 9)
}

/* ---- Reuse experiment (fictional users × services) ---- */

export interface ReuseAccount {
  user: string
  password: string
}

export interface ReuseService {
  id: string
  accounts: ReuseAccount[]
}

export function reuseExposure(services: ReuseService[], breachedServiceId: string) {
  const breach = services.find((s) => s.id === breachedServiceId)
  if (!breach) return { user: '', exposed: [] }
  const leaked = new Map<string, string>()
  for (const acc of breach.accounts) leaked.set(acc.user, acc.password)

  const exposed: string[] = []
  for (const svc of services) {
    if (svc.id === breachedServiceId) continue
    for (const acc of svc.accounts) {
      if (leaked.get(acc.user) === acc.password && !exposed.includes(svc.id)) {
        exposed.push(svc.id)
      }
    }
  }
  return { user: TARGET_USER, exposed }
}
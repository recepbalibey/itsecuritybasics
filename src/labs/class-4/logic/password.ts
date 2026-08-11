/* Class 4 , Password strength model (educational, deterministic).
 *
 * The entropy shown here is an EDUCATIONAL ESTIMATE: H = L * log2(N).
 * Real-world resistance is lower than the theoretical value, because
 * attackers prioritise leaked, dictionary and patterned passwords.
 * No password is ever stored, logged or sent anywhere.
 */

export type Strength = 'low' | 'medium' | 'high'

export type PatternId =
  | 'common'
  | 'keyboard'
  | 'repeated'
  | 'sequential'
  | 'date'
  | 'words'
  | 'reversed'
  | 'none'

export interface PasswordAnalysis {
  length: number
  classesUsed: number
  poolSize: number
  entropyBits: number
  strength: Strength
  patterns: PatternId[]
  search: string
  reasons: string[]
}

const LOWER = 26
const UPPER = 26
const DIGIT = 10
const SYMBOL = 33

const KEYBOARD_RUNS = [
  'qwerty',
  'asdfgh',
  'zxcvbn',
  'qwertz',
  'yuiop',
  'hjkl',
  '1qaz',
  '2wsx',
  '3edc',
  '4rfv',
  '5tgb',
]

const SEQUENTIAL_DIGITS = ['0123456789', '9876543210', '1234567890']

const COMMON = [
  'password',
  'password1',
  'password123',
  '123456',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty',
  'qwerty123',
  'letmein',
  'welcome',
  'welcome1',
  'admin',
  'admin123',
  'iloveyou',
  'dragon',
  'monkey',
  'abc123',
  'sunshine',
  'princess',
  'football',
  'secret',
  'secret123',
  'Password1',
  'Passw0rd',
  'P@ssw0rd',
  'P@ssw0rd!',
  'Password123',
  'Password123!',
]

function hasClass(value: string, re: RegExp): boolean {
  return re.test(value)
}

function checkPatterns(value: string): PatternId[] {
  const found: PatternId[] = []
  const lower = value.toLowerCase()

  if (COMMON.includes(value) || COMMON.includes(lower)) found.push('common')

  for (const run of KEYBOARD_RUNS) {
    if (lower.includes(run)) {
      found.push('keyboard')
      break
    }
  }

  if (SEQUENTIAL_DIGITS.some((s) => value.includes(s))) found.push('sequential')

  if (/(.)\1{2,}/.test(value)) found.push('repeated')

  if (/19\d\d|20\d\d/.test(value) && /\d{4,8}/.test(value)) found.push('date')

  const word = value.replace(/[^a-z]/gi, '')
  if (word.length >= 5 && /[a-z]{5}/i.test(value) && lower.indexOf('password') === -1) {
    found.push('words')
  }

  const reversed = lower.split('').reverse().join('')
  if (COMMON.includes(reversed)) found.push('reversed')

  return found.length > 0 ? found : ['none']
}

export function poolSizeFor(value: string): number {
  let n = 0
  if (hasClass(value, /[a-z]/)) n += LOWER
  if (hasClass(value, /[A-Z]/)) n += UPPER
  if (hasClass(value, /[0-9]/)) n += DIGIT
  if (hasClass(value, /[^A-Za-z0-9]/)) n += SYMBOL
  return n
}

export function classesUsedFor(value: string): number {
  let n = 0
  if (hasClass(value, /[a-z]/)) n += 1
  if (hasClass(value, /[A-Z]/)) n += 1
  if (hasClass(value, /[0-9]/)) n += 1
  if (hasClass(value, /[^A-Za-z0-9]/)) n += 1
  return n
}

export function analyzePassword(value: string): PasswordAnalysis {
  const length = value.length
  const classesUsed = classesUsedFor(value)
  const poolSize = poolSizeFor(value)
  const entropyBits = length > 0 && poolSize > 0 ? length * Math.log2(poolSize) : 0
  const patterns = checkPatterns(value)

  let strength: Strength
  if (patterns.includes('common')) {
    strength = 'low'
  } else {
    const raw =
      entropyBits >= 60 && length >= 12
        ? 'high'
        : entropyBits >= 36 && length >= 8
          ? 'medium'
          : 'low'
    // Patterns drag a "medium" label down to "low".
    strength = raw === 'medium' && patterns.some((p) => p !== 'none') ? 'low' : raw
  }

  const reasons: string[] = []
  if (length === 0) reasons.push('empty')
  else if (length < 8) reasons.push('short')
  if (patterns.includes('common')) reasons.push('pattern-common')
  if (patterns.includes('keyboard')) reasons.push('pattern-keyboard')
  if (patterns.includes('repeated')) reasons.push('pattern-repeated')
  if (patterns.includes('sequential')) reasons.push('pattern-sequential')
  if (patterns.includes('date')) reasons.push('pattern-date')
  if (patterns.includes('words') || patterns.includes('reversed')) reasons.push('pattern-words')
  if (strength === 'high') reasons.push('good')

  return {
    length,
    classesUsed,
    poolSize,
    entropyBits,
    strength,
    patterns,
    search: searchSpaceLabel(entropyBits),
    reasons,
  }
}

export function searchSpaceLabel(bits: number): string {
  if (bits <= 0) return '0'
  if (bits >= 90) return `${10 ** (bits / 10 - 2)}e${Math.floor(bits / 10) * 10 + 10}`
  if (bits <= 20) return `${Math.round(2 ** bits).toLocaleString('en-US')}`
  return `${(2 ** bits).toExponential(1)}`
}

/** Deterministic "hard to guess" score used only to order the example ranking. */
export function rankScore(value: string): number {
  const a = analyzePassword(value)
  let score = a.entropyBits
  if (a.patterns.includes('common')) score -= 60
  if (a.patterns.includes('keyboard')) score -= 40
  if (a.patterns.includes('sequential')) score -= 32
  if (a.patterns.includes('repeated')) score -= 24
  if (a.patterns.includes('date')) score -= 24
  if (a.patterns.includes('words') || a.patterns.includes('reversed')) score -= 100
  return score
}

export interface RankExample {
  id: string
  value: string
  rankScore: number
}

/** Examples used in the "rank from easiest to hardest" exercise. */
export function rankExamples(values: Record<string, string>): RankExample[] {
  return Object.entries(values)
    .map(([id, value]) => ({ id, value, rankScore: rankScore(value) }))
    .sort((a, b) => a.rankScore - b.rankScore)
}

/** Ascending order (easiest first) of the given example ids by difficulty. */
export function expectedOrder(values: Record<string, string>): string[] {
  return rankExamples(values).map((e) => e.id)
}

export type RankTier = 'weak' | 'moderate' | 'strong'

export function tierFor(score: number): RankTier {
  if (score < 30) return 'weak'
  if (score < 55) return 'moderate'
  return 'strong'
}
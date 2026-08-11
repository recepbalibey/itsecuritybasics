/* Real hashing via the Web Crypto API (SHA-256 / SHA-512).
   Nothing here fakes output: digests come from crypto.subtle.digest. */

const utf8 = new TextEncoder()

export function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function bytesFrom(text: string): Uint8Array {
  return new TextEncoder().encode(text)
}

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', utf8.encode(text))
  return bufToHex(digest)
}

export async function sha512(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-512', utf8.encode(text))
  return bufToHex(digest)
}

/** A real digest over raw bytes , used for certificate fingerprints. */
export async function sha256OfBytes(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return bufToHex(digest)
}

/** Count differing bytes between two equal-length hex digests. */
export function changedBytes(a: string, b: string): number {
  let count = 0
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i += 2) {
    if (parseInt(a.slice(i, i + 2), 16) !== parseInt(b.slice(i, i + 2), 16)) count++
  }
  return count
}

/** Count differing bits between two equal-length hex digests. */
export function changedBits(a: string, b: string): number {
  let count = 0
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i++) {
    const x = parseInt(a[i], 16)
    const y = parseInt(b[i], 16)
    let d = x ^ y
    while (d > 0) {
      count += d & 1
      d >>= 1
    }
  }
  return count
}

/* ---- Educational toy hash ---- */

/**
 * Toy 8-bit FNV-like hash. Deliberately tiny (256 buckets) so students can
 * watch collisions appear. NEVER presented as cryptographically secure , 
 * always rendered with an "educational only" label.
 */
export function toyHash8(input: string): string {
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

/** Search a short suffix space for two messages with the same toy digest. */
export function findToyCollision(base: string, maxTries = 4000): ToyCollisionPair {
  const seen = new Map<string, string>()
  for (let i = 1; i <= maxTries; i++) {
    const msg = `${base || 'MESSAGE'}${i}`
    const h = toyHash8(msg)
    const other = seen.get(h)
    if (other !== undefined && other !== msg) {
      return { a: other, b: msg, hash: h }
    }
    seen.set(h, msg)
  }
  throw new Error('toy collision search did not converge')
}
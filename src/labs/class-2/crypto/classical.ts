const A = 'A'.charCodeAt(0)

export function isAlpha(ch: string): boolean {
  return ch >= 'A' && ch <= 'Z'
}

/** Caesar shift for a single uppercase letter. Positive shift = encrypt. */
export function caesarShift(ch: string, shift: number): string {
  if (!isAlpha(ch)) return ch
  return String.fromCharCode(((ch.charCodeAt(0) - A + shift) % 26 + 26) % 26 + A)
}

/** Apply a shift to every letter of text, leaving spaces/punctuation untouched. */
export function caesarApply(text: string, shift: number): string {
  return text.toUpperCase().split('').map((ch) => caesarShift(ch, shift)).join('')
}

export interface BruteForceResult {
  shift: number
  text: string
}

export function caesarBruteForce(ciphertext: string): BruteForceResult[] {
  return Array.from({ length: 26 }, (_, s) => ({
    shift: s,
    text: caesarApply(ciphertext, -s),
  }))
}

export const QWERTY = 'QWERTYUIOPASDFGHJKLZXCVBNM'
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function substitutionApply(
  text: string,
  map: string,
  direction: 'encrypt' | 'decrypt',
): string {
  const trimmed = map.toUpperCase().padEnd(26, '_').slice(0, 26)
  const raw = direction === 'encrypt' ? [ALPHABET, trimmed] : [trimmed, ALPHABET]
  const from = raw[0]
  const to = raw[1]
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      if (!isAlpha(ch)) return ch
      const i = from.indexOf(ch)
      return i === -1 ? ch : to[i]
    })
    .join('')
}

/**
 * Columnar transposition. Write the message into a grid of `width` columns
 * row by row (padding with 'X'), then read it out column by column.
 * The reverse reconstructs the grid and reads row by row.
 */
export function transposeApply(text: string, width: number, direction: 'encrypt' | 'decrypt'): string {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, '')
  if (clean.length === 0 || width < 2) return clean
  if (direction === 'encrypt') {
    const rows = Math.ceil(clean.length / width)
    const grid: string[][] = []
    for (let r = 0; r < rows; r++) {
      const row: string[] = []
      for (let c = 0; c < width; c++) {
        const idx = r * width + c
        row.push(idx < clean.length ? clean[idx] : 'X')
      }
      grid.push(row)
    }
    let out = ''
    for (let c = 0; c < width; c++) {
      for (let r = 0; r < rows; r++) out += grid[r][c]
    }
    return out
  }
  const rows = Math.ceil(clean.length / width)
  const cols = Math.ceil(clean.length / rows)
  const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(''))
  let k = 0
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      if (k < clean.length) {
        grid[r][c] = clean[k]
        k++
      }
    }
  }
  let out = ''
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) out += grid[r][c]
  }
  return out.replace(/X+$/, '')
}

/** Render a message as a width column grid for the transposition visual. */
export function buildGrid(text: string, width: number): string[][] {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, '')
  const rows = Math.max(1, Math.ceil(clean.length / width))
  const grid: string[][] = []
  for (let r = 0; r < rows; r++) {
    const row: string[] = []
    for (let c = 0; c < width; c++) {
      const idx = r * width + c
      row.push(idx < clean.length ? clean[idx] : '')
    }
    grid.push(row)
  }
  return grid
}

/** Cell index → grid position (row, col) for a cleaned message of given width. */
export function cellPositions(text: string, width: number): { row: number; col: number }[] {
  const clean = text.toUpperCase().replace(/[^A-Z]/g, '')
  return clean.split('').map((_, i) => ({ row: Math.floor(i / width), col: i % width }))
}
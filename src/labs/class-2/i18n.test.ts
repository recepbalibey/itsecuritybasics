// @ts-nocheck -- test uses dynamic dict traversal
import { describe, expect, it } from 'vitest'
import { en, dictionaries } from '../../i18n/dictionaries'
import type { Dict } from '../../i18n/dictionaries'

const de = dictionaries.de

function walk(dict: Dict, prefix: string, out: string[]) {
  for (const k of Object.keys(dict)) {
    const v = dict[k]; const p = prefix ? prefix + '.' + k : k
    if (typeof v === 'string') out.push(p)
    else walk(v as Dict, p, out)
  }
}

function getByPath(dict: Dict, path: string): string | null {
  let node: any = dict
  for (const part of path.split('.')) {
    if (typeof node === 'string') return null
    const n = node[part]; if (n === undefined) return null; node = n
  }
  return typeof node === 'string' ? node : null
}

describe('class-2 i18n dictionaries', () => {
  const enKeys: string[] = []; const deKeys: string[] = []
  walk(en.c2 as Dict, 'c2', enKeys); walk(de.c2 as Dict, 'c2', deKeys)

  it('DE mirrors EN', () => {
    expect(deKeys.length).toBeGreaterThan(100)
    expect(deKeys).toEqual(expect.arrayContaining(enKeys))
    expect(enKeys).toEqual(expect.arrayContaining(deKeys))
  })

  it('break.weakTitle resolves', () => { expect(getByPath(en, 'c2.break.weakTitle')).toBeTruthy() })
  it('cipher.modes.caesar resolves', () => { expect(getByPath(en, 'c2.cipher.modes.caesar')).toBeTruthy() })
  it('sym.question resolves', () => { expect(getByPath(en, 'c2.sym.question')).toBeTruthy() })
  it('kex.problemTitle resolves', () => { expect(getByPath(en, 'c2.kex.problemTitle')).toBeTruthy() })
  it('keys.pairTitle resolves', () => { expect(getByPath(en, 'c2.keys.pairTitle')).toBeTruthy() })
  it('hybrid.question resolves', () => { expect(getByPath(en, 'c2.hybrid.question')).toBeTruthy() })
  it('hash.question resolves', () => { expect(getByPath(en, 'c2.hash.question')).toBeTruthy() })
  it('coll.toyTitle resolves', () => { expect(getByPath(en, 'c2.coll.toyTitle')).toBeTruthy() })
  it('macsig.conceptTitle resolves', () => { expect(getByPath(en, 'c2.macsig.conceptTitle')).toBeTruthy() })
})
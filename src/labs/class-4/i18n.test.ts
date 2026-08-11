import { describe, expect, it } from 'vitest'
import { en, dictionaries } from '../../i18n/dictionaries'
import type { Dict } from '../../i18n/dictionaries'
import copySrc from './copy.tsx?raw'
import indexSrc from './index.tsx?raw'
import labFrameSrc from './components/LabFrame.tsx?raw'
import missionSrc from './labs/MissionBriefing.tsx?raw'
import strengthSrc from './labs/Strength.tsx?raw'
import attackSrc from './labs/Attack.tsx?raw'
import storageSrc from './labs/Storage.tsx?raw'
import saltSrc from './labs/SaltPepper.tsx?raw'
import mfaSrc from './labs/MfaLab.tsx?raw'
import authzSrc from './labs/AuthzLab.tsx?raw'
import accessSrc from './labs/AccessLab.tsx?raw'
import blastSrc from './labs/BlastRadius.tsx?raw'

const de = dictionaries.de

function walk(dict: Dict, prefix: string, out: string[]) {
  for (const k of Object.keys(dict)) {
    const v = dict[k]
    const p = prefix ? prefix + '.' + k : k
    if (typeof v === 'string') out.push(p)
    else walk(v as Dict, p, out)
  }
}

function getByPath(dict: Dict, path: string): string | null {
  let node: Dict | string = dict
  for (const part of path.split('.')) {
    if (typeof node === 'string') return null
    const next: Dict | string = node[part]
    if (next === undefined) return null
    node = next
  }
  return typeof node === 'string' ? node : null
}

const LAB_PREFIXES = [
  'mission', 'strength', 'attack', 'storage', 'salt', 'mfa', 'authz', 'access', 'blast',
]

const SOURCES = [
  copySrc, indexSrc, labFrameSrc,
  missionSrc, strengthSrc, attackSrc, storageSrc, saltSrc, mfaSrc, authzSrc, accessSrc, blastSrc,
]

describe('class-4 i18n dictionaries', () => {
  const enKeys: string[] = []
  const deKeys: string[] = []
  walk(en.c4 as Dict, 'c4', enKeys)
  walk(de.c4 as Dict, 'c4', deKeys)

  it('German mirrors every English key under c4', () => {
    expect(deKeys.length).toBeGreaterThan(0)
    expect(deKeys).toEqual(expect.arrayContaining(enKeys))
    expect(enKeys).toEqual(expect.arrayContaining(deKeys))
  })

  it('every dynamic lab prefix (title/short/guidance) exists', () => {
    for (const k of LAB_PREFIXES) {
      for (const sub of ['title', 'short', 'guidance']) {
        const path = 'c4.labs.' + k + '.' + sub
        expect(getByPath(en, path), 'EN missing ' + path).toBeTruthy()
        expect(getByPath(de, path), 'DE missing ' + path).toBeTruthy()
      }
    }
  })

  it('every static t() key used in class-4 source files resolves to a string', () => {
    const used = new Set<string>()
    for (const src of SOURCES) {
      for (const m of src.matchAll(/t\('(c4\.[A-Za-z0-9_.]+)'\)/g)) used.add(m[1])
      for (const m of src.matchAll(/t\("(c4\.[A-Za-z0-9_.]+)"\)/g)) used.add(m[1])
    }
    expect(used.size).toBeGreaterThan(50)
    const missing: string[] = []
    for (const k of used) {
      const v = getByPath(en, k)
      if (v === null || v === k) missing.push(k)
    }
    expect(missing).toEqual([])
  })
})
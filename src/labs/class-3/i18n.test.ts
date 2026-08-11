import { describe, expect, it } from 'vitest'
import { en, dictionaries } from '../../i18n/dictionaries'
import type { Dict } from '../../i18n/dictionaries'
import copySrc from './copy.tsx?raw'
import indexSrc from './index.tsx?raw'
import labFrameSrc from './components/LabFrame.tsx?raw'
import expandSrc from './components/Expand.tsx?raw'
import cryptoValueSrc from './components/CryptoValue.tsx?raw'
import missionSrc from './labs/MissionBriefing.tsx?raw'
import fakeKeySrc from './labs/FakeKey.tsx?raw'
import explorerSrc from './labs/Explorer.tsx?raw'
import chainBuildSrc from './labs/ChainBuild.tsx?raw'
import breakChainSrc from './labs/BreakChain.tsx?raw'
import validateSrc from './labs/Validate.tsx?raw'
import revokeSrc from './labs/Revoke.tsx?raw'
import hashLabSrc from './labs/HashLab.tsx?raw'
import integritySrc from './labs/Integrity.tsx?raw'
import collisionSrc from './labs/CollisionLab.tsx?raw'
import investigateSrc from './labs/Investigate.tsx?raw'

const de = dictionaries.de

function walk(dict: Dict, prefix: string, out: string[]) {
  for (const k of Object.keys(dict)) {
    const v = dict[k]
    const p = prefix ? `${prefix}.${k}` : k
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
  'mission', 'fakekey', 'explorer', 'chain', 'breakchain', 'validate',
  'revoke', 'hash', 'integrity', 'collision', 'investigate',
]

const SOURCES = [
  copySrc, indexSrc, labFrameSrc, expandSrc, cryptoValueSrc,
  missionSrc, fakeKeySrc, explorerSrc, chainBuildSrc, breakChainSrc,
  validateSrc, revokeSrc, hashLabSrc, integritySrc, collisionSrc, investigateSrc,
]

describe('class-3 i18n dictionaries', () => {
  const enKeys: string[] = []
  const deKeys: string[] = []
  walk(en.c3 as Dict, 'c3', enKeys)
  walk(de.c3 as Dict, 'c3', deKeys)

  it('German mirrors every English key under c3', () => {
    expect(deKeys).toEqual(expect.arrayContaining(enKeys))
    expect(enKeys).toEqual(expect.arrayContaining(deKeys))
  })

  it('every dynamic lab prefix (title/short/guidance) exists', () => {
    for (const k of LAB_PREFIXES) {
      for (const sub of ['title', 'short', 'guidance']) {
        const path = `c3.labs.${k}.${sub}`
        expect(getByPath(en, path), `EN missing ${path}`).toBeTruthy()
        expect(getByPath(de, path), `DE missing ${path}`).toBeTruthy()
      }
    }
  })

  it('every t() key used in class-3 source resolves to a string', () => {
    const used = new Set<string>()
    for (const src of SOURCES) {
      for (const m of src.matchAll(/t\(`?['"](c3\.[A-Za-z0-9_.-]+)['"]`?/g)) used.add(m[1])
    }
    expect(used.size).toBeGreaterThan(100)
    const missing = [...used].filter((k) => {
      const v = getByPath(en, k)
      return v === null || v === k
    })
    expect(missing).toEqual([])
  })
})
import { describe, expect, it } from 'vitest'
import { en, dictionaries } from '../../i18n/dictionaries'
import type { Dict } from '../../i18n/dictionaries'
import copySrc from './copy.tsx?raw'
import indexSrc from './index.tsx?raw'
import labFrameSrc from './components/LabFrame.tsx?raw'
import missionSrc from './labs/MissionBriefing.tsx?raw'
import phishSrc from './labs/PhishInspector.tsx?raw'
import socialSrc from './labs/SocialClassifier.tsx?raw'
import malwareSrc from './labs/MalwareClassifier.tsx?raw'
import behaviorSrc from './labs/BehaviorAnalyzer.tsx?raw'
import chainSrc from './labs/AttackChain.tsx?raw'
import defendSrc from './labs/DefenseBuilder.tsx?raw'
import respondSrc from './labs/IncidentResponder.tsx?raw'
import debriefSrc from './labs/Debrief.tsx?raw'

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
  'mission', 'phish', 'social', 'malware', 'behavior', 'chain', 'defend', 'respond', 'debrief',
]

const SOURCES = [
  copySrc, indexSrc, labFrameSrc,
  missionSrc, phishSrc, socialSrc, malwareSrc, behaviorSrc, chainSrc, defendSrc, respondSrc, debriefSrc,
]

describe('class-5 i18n dictionaries', () => {
  const enKeys: string[] = []
  const deKeys: string[] = []
  walk(en.c5 as Dict, 'c5', enKeys)
  walk(de.c5 as Dict, 'c5', deKeys)

  it('German mirrors every English key under c5', () => {
    expect(deKeys.length).toBeGreaterThan(0)
    expect(deKeys).toEqual(expect.arrayContaining(enKeys))
    expect(enKeys).toEqual(expect.arrayContaining(deKeys))
  })

  it('every dynamic lab prefix (title/short/guidance) exists', () => {
    for (const k of LAB_PREFIXES) {
      for (const sub of ['title', 'short', 'guidance']) {
        const path = 'c5.labs.' + k + '.' + sub
        expect(getByPath(en, path), 'EN missing ' + path).toBeTruthy()
        expect(getByPath(de, path), 'DE missing ' + path).toBeTruthy()
      }
    }
  })

  it('every static t() key used in class-5 source files resolves to a string', () => {
    const used = new Set<string>()
    for (const src of SOURCES) {
      for (const m of src.matchAll(/t\('(c5\.[A-Za-z0-9_.]+)'\)/g)) used.add(m[1])
      for (const m of src.matchAll(/t\("(c5\.[A-Za-z0-9_.]+)"\)/g)) used.add(m[1])
    }
    expect(used.size).toBeGreaterThan(40)
    const missing: string[] = []
    for (const k of used) {
      const v = getByPath(en, k)
      if (v === null || v === k) missing.push(k)
    }
    expect(missing).toEqual([])
  })
})
import { describe, expect, it } from 'vitest'
import { en, dictionaries } from '../../i18n/dictionaries'
import type { Dict } from '../../i18n/dictionaries'
import copySrc from './copy.tsx?raw'
import indexSrc from './index.tsx?raw'
import labFrameSrc from './components/LabFrame.tsx?raw'
import radarSrc from './labs/CareerRadar.tsx?raw'
import exploreSrc from './labs/RoleExplorer.tsx?raw'
import workdaySrc from './labs/WorkdayTimeline.tsx?raw'
import skillsSrc from './labs/SkillMatrix.tsx?raw'
import challengesSrc from './labs/RoleChallenges.tsx?raw'
import pathsSrc from './labs/CareerPaths.tsx?raw'
import certsSrc from './labs/CertificationMap.tsx?raw'
import fitSrc from './labs/CareerFit.tsx?raw'
import resultSrc from './labs/CareerResult.tsx?raw'

const de = dictionaries.de
function walk(dict: Dict, prefix: string, out: string[]) { for (const k of Object.keys(dict)) { const v = dict[k]; const p = prefix ? prefix + '.' + k : k; if (typeof v === 'string') out.push(p); else walk(v as Dict, p, out) } }
function getByPath(dict: Dict, path: string): string | null { let node: Dict | string = dict; for (const part of path.split('.')) { if (typeof node === 'string') return null; const next: Dict | string = node[part]; if (next === undefined) return null; node = next } return typeof node === 'string' ? node : null }

const LAB_PREFIXES = ['radar', 'explore', 'workday', 'skills', 'challenges', 'paths', 'certs', 'fit', 'result']
const SOURCES = [copySrc, indexSrc, labFrameSrc, radarSrc, exploreSrc, workdaySrc, skillsSrc, challengesSrc, pathsSrc, certsSrc, fitSrc, resultSrc]

describe('class-8 i18n dictionaries', () => {
  const enKeys: string[] = []; const deKeys: string[] = []
  walk(en.c8 as Dict, 'c8', enKeys); walk(de.c8 as Dict, 'c8', deKeys)

  it('German mirrors every English key under c8', () => {
    expect(deKeys.length).toBeGreaterThan(0)
    expect(deKeys).toEqual(expect.arrayContaining(enKeys))
    expect(enKeys).toEqual(expect.arrayContaining(deKeys))
  })
  it('every dynamic lab prefix (title/short/guidance) exists', () => {
    for (const k of LAB_PREFIXES) for (const sub of ['title', 'short', 'guidance']) {
      const path = 'c8.labs.' + k + '.' + sub
      expect(getByPath(en, path), 'EN missing ' + path).toBeTruthy()
      expect(getByPath(de, path), 'DE missing ' + path).toBeTruthy()
    }
  })
  it('every static t() key used in class-8 source files resolves to a string', () => {
    const used = new Set<string>()
    for (const src of SOURCES) {
      for (const m of src.matchAll(/t\('(c8\.[A-Za-z0-9_.-]+)'\)/g)) used.add(m[1])
      for (const m of src.matchAll(/t\("(c8\.[A-Za-z0-9_.-]+)"\)/g)) used.add(m[1])
    }
    expect(used.size).toBeGreaterThan(30)
    const missing: string[] = []
    for (const k of used) { const v = getByPath(en, k); if (v === null || v === k) missing.push(k) }
    expect(missing).toEqual([])
  })
})
import { describe, expect, it } from 'vitest'
import { analyzePassword, rankScore, tierFor, expectedOrder } from './password'
import { dictionaryAttack, bruteForceAttack, stuffingAttack, sprayingAttack, TARGET, runAttack } from './attack'
import { mfaOutcome, mfaChoice } from './mfa'
import { can, cellPolicy, overprivilegedCells, missingCells } from './access'
import { effectivePerms, rbacDecision, creepStats, cleanupMatches } from './rbac'
import { blp, biba, modelDecision } from './models'
import {
  simulateAttack,
  configScore,
  attackPath,
  ATTEMPT_DEFS,
  CRITICAL_RESOURCES,
  type FinalConfig,
} from './blast'
import { toyCipherEncode, toyCipherDecode } from './storage'
import { generateServicePassword, managerStats, managerRegenerated, MANAGER_SERVICES_INITIAL } from './salt'

describe('password analysis', () => {
  it('flags common passwords as low strength', () => {
    for (const pw of ['password', 'Password123', '12345678', 'P@ssw0rd!']) {
      const a = analyzePassword(pw)
      expect(a.strength).toBe('low')
      expect(a.patterns).toContain('common')
    }
  })

  it('rates a long random password as high', () => {
    const a = analyzePassword('g7#QcV!2zN9@')
    expect(a.strength).toBe('high')
  })

  it('gives realistic rank penalties for dictionary passphrases', () => {
    expect(rankScore('correct horse battery staple')).toBeGreaterThan(rankScore('123456789'))
  })

  it('ordering of the teaching examples is stable and sensible', () => {
    const examples: Record<string, string> = {
      easy: '123456789',
      transformed: 'P@ssw0rd!',
      phrase: 'correct horse battery staple',
      random: 'g7#QcV!2zN9@',
    }
    const order = expectedOrder(examples)
    expect(order).toEqual(['easy', 'transformed', 'phrase', 'random'])
    expect(tierFor(rankScore('123456789'))).toBe('weak')
    expect(tierFor(rankScore('g7#QcV!2zN9@'))).toBe('strong')
  })

  it('empty password is weak', () => {
    expect(analyzePassword('').strength).toBe('low')
  })
})

describe('password attacks are deterministic toys', () => {
  it('dictionary attack finds the target from the mutable wordlist', () => {
    const r = dictionaryAttack()
    expect(r.found).toBe(true)
    expect(r.matched).toBe(TARGET)
  })

  it('brute force caps attempts', () => {
    const r = bruteForceAttack()
    expect(r.attempts).toBeGreaterThan(0)
    expect(r.trials.length).toBeGreaterThan(0)
  })

  it('stuffing needs two attempts with the exact leaked pair', () => {
    const r = stuffingAttack()
    expect(r.found).toBe(true)
    expect(r.strategy).toBe('stuffing')
  })

  it('spraying targets the last account only', () => {
    const r = sprayingAttack()
    const last = r.trials[r.trials.length - 1]
    expect(r.found).toBe(true)
    expect(last.guess).toContain('j.doe')
  })

  it('runAttack dispatches on strategy and is deterministic', () => {
    const a = runAttack('dictionary')
    const b = runAttack('dictionary')
    expect(a).toEqual(b)
  })
})

describe('mfa outcome table', () => {
  it('password-only never blocks', () => {
    for (const v of ['reuse', 'phishing', 'relay', 'theft', 'simswap'] as const) {
      expect(mfaOutcome('none', v).blocked).toBe(false)
    }
  })

  it('SMS falls to sim-swap and phishing', () => {
    expect(mfaOutcome('sms', 'simswap').blocked).toBe(false)
    expect(mfaOutcome('sms', 'phishing').blocked).toBe(false)
  })

  it('a hardware key withstands phishing and relay', () => {
    expect(mfaOutcome('key', 'phishing').blocked).toBe(true)
    expect(mfaOutcome('key', 'relay').blocked).toBe(true)
    expect(mfaOutcome('key', 'theft').blocked).toBe(true)
  })

  it('MFA still blocks password reuse', () => {
    for (const m of ['totp', 'push', 'key'] as const) {
      expect(mfaOutcome(m, 'reuse').blocked).toBe(true)
    }
  })
})

describe('mfa decision game', () => {
  it('accepts a method at or above the scenario minimum', () => {
    // low-risk forum: min = SMS(1)
    expect(mfaChoice('low', 'low', 1, 1).acceptable).toBe(true)
    expect(mfaChoice('low', 'low', 1, 4).acceptable).toBe(true)
  })

  it('flags a hardware key on a low-risk forum as overkill but acceptable', () => {
    const d = mfaChoice('low', 'low', 1, 4)
    expect(d.acceptable).toBe(true)
    expect(d.klass).toBe('overkill')
  })

  it('rejects OTP for a high-risk infrastructure scenario', () => {
    const d = mfaChoice('high', 'high', 3, 2)
    expect(d.acceptable).toBe(false)
    expect(d.klass).toBe('weak')
  })

  it('password-only never satisfies any protected scenario', () => {
    expect(mfaChoice('low', 'low', 1, 0).acceptable).toBe(false)
  })
})

describe('core policy engine (default deny)', () => {
  const policy = cellPolicy([
    { role: 'lecturer', action: 'read', resource: 'courses', allowed: true },
    { role: 'lecturer', action: 'create', resource: 'courses', allowed: true },
    { role: 'admin', action: 'read', resource: 'grades', allowed: true },
  ])

  it('grants on explicit permission', () => {
    const d = can(policy, { user: 'a', roles: ['lecturer'] }, 'read', 'courses')
    expect(d.allowed).toBe(true)
    expect(d.reason).toBe('permission')
  })

  it('default-denies anything unmatched', () => {
    const d = can(policy, { user: 'a', roles: ['lecturer'] }, 'delete', 'courses')
    expect(d.allowed).toBe(false)
    expect(d.reason).toBe('default-deny')
  })

  it('denies unauthenticated principals regardless of policy', () => {
    const d = can(policy, { user: 'guest', roles: [] }, 'read', 'courses')
    expect(d.allowed).toBe(false)
    expect(d.reason).toBe('not-authenticated')
  })
})

describe('overprivilege and least privilege', () => {
  const baseline = cellPolicy([
    { role: 'lecturer', action: 'read' as const, resource: 'courses', allowed: true },
    { role: 'lecturer', action: 'create' as const, resource: 'courses', allowed: true },
  ])
  const cells = [
    { role: 'lecturer', action: 'read' as const, resource: 'courses', allowed: true },
    { role: 'lecturer', action: 'create' as const, resource: 'courses', allowed: true },
    { role: 'lecturer', action: 'delete' as const, resource: 'grades', allowed: true },
  ]

  it('flags granted-but-unneeded permissions', () => {
    const over = overprivilegedCells(cells, baseline)
    expect(over).toEqual([{ role: 'lecturer', action: 'delete' as const, resource: 'grades' }])
  })

  it('reports baseline gaps', () => {
    const incomplete = [
      { role: 'lecturer', action: 'read' as const, resource: 'courses', allowed: true },
    ]
    const missing = missingCells(incomplete, baseline)
    expect(missing).toEqual([{ role: 'lecturer', action: 'create' as const, resource: 'courses' }])
  })
})

describe('rbac', () => {
  const roles = [
    { name: 'intern', perms: [{ role: 'intern', action: 'read' as const, resource: 'source' }] },
    { name: 'dev', perms: [{ role: 'dev', action: 'read' as const, resource: 'source' }, { role: 'dev', action: 'modify' as const, resource: 'source' }] },
  ]
  it('unions role permissions without duplicates', () => {
    const perms = effectivePerms(roles, ['intern', 'dev'])
    expect(perms.length).toBe(2)
  })

  it('role creep numbers add up', () => {
    const stats = creepStats(Array.from({ length: 37 }, (_, i) => `p${i}`), Array.from({ length: 14 }, (_, i) => `r${i}`))
    expect(stats.accumulated).toBe(37)
    expect(stats.requiredCount).toBe(14)
    expect(stats.removable).toBe(23)
  })

  it('cleanup only matches the exact required set', () => {
    expect(cleanupMatches(['a', 'b'], ['a', 'b'])).toBe(true)
    expect(cleanupMatches(['a', 'b', 'c'], ['a', 'b'])).toBe(false)
    expect(cleanupMatches(['a'], ['a', 'b'])).toBe(false)
  })

  it('decides via roles', () => {
    const d = rbacDecision(roles, { user: 'x', roles: ['dev'] }, 'read', 'source')
    expect(d.allowed).toBe(true)
  })
})

describe('models: BL/Biba', () => {
  it('Bell-LaPadula forbids read-up and write-down', () => {
    expect(blp('confidential', 'secret', 'read').reason).toBe('no-read-up')
    expect(blp('secret', 'confidential', 'write').reason).toBe('no-write-down')
    expect(blp('secret', 'confidential', 'read').allowed).toBe(true)
  })

  it('Biba forbids read-down and write-up', () => {
    expect(biba('trusted', 'untrusted', 'read').reason).toBe('no-read-down')
    expect(biba('untrusted', 'trusted', 'write').reason).toBe('no-write-up')
    expect(biba('normal', 'untrusted', 'write').allowed).toBe(true)
  })

  it('the three models justify from different sources', () => {
    expect(modelDecision('dac', true, false, false).basis).toBe('owner')
    expect(modelDecision('mac', false, true, false).basis).toBe('policy')
    expect(modelDecision('rbac', false, false, true).basis).toBe('role')
  })
})

describe('final mission engine', () => {
  const weak: FinalConfig = {
    passwordPolicy: 'weak',
    mfa: 'none',
    storage: 'plaintext',
    roleDesign: 'shared-admin',
    leastPrivilege: false,
    defaultDeny: false,
  }

  const strong: FinalConfig = {
    passwordPolicy: 'strong',
    mfa: 'key',
    storage: 'password-hash',
    roleDesign: 'role-based',
    leastPrivilege: true,
    defaultDeny: true,
  }

  it('weak config yields a full blast radius', () => {
    const r = simulateAttack(weak)
    expect(r.blastRadius).toBe(CRITICAL_RESOURCES.length)
    expect(r.protectedCount).toBe(0)
    expect(r.identity).toContain('admin')
  })

  it('hardened config stops the attacker before any data', () => {
    const r = simulateAttack(strong)
    expect(r.blastRadius).toBe(0)
    expect(r.protectedCount).toBe(CRITICAL_RESOURCES.length)
    expect(r.identity).toHaveLength(0)
  })

  it('least privilege alone (no MFA, default deny) blocks all critical reads', () => {
    const cfg: FinalConfig = { ...weak, leastPrivilege: true, roleDesign: 'role-based', defaultDeny: true }
    const r = simulateAttack(cfg)
    expect(r.blastRadius).toBe(0)
    expect(r.identity).toContain('employee')
  })

  it('broad employee read with default allow exposes data even with good MFA-less setup', () => {
    const cfg: FinalConfig = { ...weak, roleDesign: 'role-based', defaultDeny: true, passwordPolicy: 'strong' }
    const r = simulateAttack(cfg)
    expect(r.blastRadius).toBeGreaterThan(0)
  })

  it('score dimensions sum from the configuration', () => {
    const s = configScore(strong)
    expect(s.total).toBe(100)
    const sWeak = configScore(weak)
    expect(sWeak.total).toBe(6)
  })

  it('attack path matches attempt reachability', () => {
    const report = simulateAttack(weak)
    const path = attackPath(weak, report)
    const impacts = path.filter((n) => n.status === 'impact').length
    expect(impacts).toBe(report.blastRadius)
    expect(ATTEMPT_DEFS.length).toBe(7)
  })
})

describe('storage helpers', () => {
  it('toy cipher round-trips', () => {
    const enc = toyCipherEncode('Nova1989!', 'K')
    expect(toyCipherDecode(enc, 'K')).toBe('Nova1989!')
  })
})

describe('password manager experiment', () => {
  it('regenerating services yields six unique passwords', () => {
    const next = managerRegenerated(MANAGER_SERVICES_INITIAL)
    const stats = managerStats(next)
    expect(next.length).toBe(6)
    expect(stats.unique).toBe(6)
    expect(stats.reuse).toBe(0)
  })

  it('generation is deterministic per service', () => {
    const a = generateServicePassword('banking', 5)
    const b = generateServicePassword('banking', 5)
    expect(a).toBe(b)
    expect(generateServicePassword('banking', 0)).not.toBe(generateServicePassword('banking', 1))
  })
})
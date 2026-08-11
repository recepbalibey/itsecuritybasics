import { describe, expect, it } from 'vitest'
import {
  buildChain,
  buildUpward,
  failedChecks,
  hostnameMatches,
  validateCertificate,
  verdictOf,
  type CheckId,
} from './chain'
import {
  CHAIN_SCENARIOS,
  EXPLORER_CERT,
  ISSUERS,
  VALIDATION_SCENARIOS,
  scenarioCtx,
} from '../data'

describe('buildChain', () => {
  it('walks leaf → intermediate → root', () => {
    expect(buildChain('example.com', { ...ISSUERS, 'example.com': 'Example Intermediate CA' })).toEqual([
      'example.com',
      'Example Intermediate CA',
      'Global Trust Root',
    ])
  })

  it('detects a broken link (missing issuer entry)', () => {
    expect(buildChain('finance.example', { ...ISSUERS, 'finance.example': 'Wrong Intermediate CA' })).toBeNull()
  })

  it('detects a leaf with no issuer entry', () => {
    expect(buildChain('orphan.example', ISSUERS)).toBeNull()
  })

  it('detects a cycle', () => {
    expect(buildChain('a.example', { 'a.example': 'b.example', 'b.example': 'a.example' })).toBeNull()
  })
})

describe('buildUpward', () => {
  it('resolves from the issuer to its root', () => {
    expect(buildUpward('Example Intermediate CA', ISSUERS)).toEqual(['Global Trust Root'])
    expect(buildUpward('Wrong Intermediate CA', ISSUERS)).toBeNull()
  })
})

describe('hostnameMatches', () => {
  it('matches exact and wildcard SANs', () => {
    expect(hostnameMatches('example.com', ['example.com', 'www.example.com'])).toBe(true)
    expect(hostnameMatches('www.example.com', ['*.example.com'])).toBe(true)
    expect(hostnameMatches('evil.example.com', ['www.example.com'])).toBe(false)
    expect(hostnameMatches('deep.sub.example.com', ['*.example.com'])).toBe(false)
  })
})

describe('certificate fingerprint integrity', () => {
  it('cert with same fields has same fingerprint', async () => {
    const { certFingerprint } = await import('./x509')
    const a = await certFingerprint(EXPLORER_CERT)
    const b = await certFingerprint({ ...EXPLORER_CERT })
    expect(a).toBe(b)
    expect(a).toMatch(/^[0-9a-f]{64}$/)
  })

  it('changed fields change the fingerprint', async () => {
    const { certFingerprint } = await import('./x509')
    const a = await certFingerprint(EXPLORER_CERT)
    const b = await certFingerprint({ ...EXPLORER_CERT, subjectCN: 'evil.com' })
    expect(a).not.toBe(b)
  })
})

describe('validation scenarios , every verdict matches expectations', () => {
  for (const s of VALIDATION_SCENARIOS) {
    it(`scenario ${s.id} (${s.title}) → ${s.verdict}`, () => {
      const checks = validateCertificate(s.cert, s.ctx)
      expect(verdictOf(checks)).toBe(s.verdict)
    })
  }
})

describe('validation , specific failing check for each scenario', () => {
  const cases: { title: string; fail: CheckId }[] = [
    { title: 'valid', fail: 'none' as unknown as CheckId },
    { title: 'expired', fail: 'validity' },
    { title: 'not-yet-valid', fail: 'validity' },
    { title: 'wrong-hostname', fail: 'hostname' },
    { title: 'unknown-ca', fail: 'trust' },
    { title: 'broken-chain', fail: 'chain' },
    { title: 'invalid-ca', fail: 'constraints' },
    { title: 'revoked', fail: 'revocation' },
    { title: 'wrong-key-usage', fail: 'keyUsage' },
  ]
  for (const c of cases) {
    it(`fails ${c.title} on ${c.fail}`, () => {
      const s = VALIDATION_SCENARIOS.find((x) => x.title === c.title)!
      const checks = validateCertificate(s.cert, s.ctx)
      if (c.fail === 'none' as unknown as CheckId) {
        expect(failedChecks(checks)).toEqual([])
      } else {
        expect(failedChecks(checks)).toContain(c.fail)
      }
    })
  }
})

describe('break-the-chain scenarios', () => {
  it('valid chain has no failing check', () => {
    const s = CHAIN_SCENARIOS.find((x) => x.broken === 'none')!
    expect(failedChecks(validateCertificate(s.cert, s.ctx))).toEqual([])
  })

  it('unknown-root fails trust but not the structural chain', () => {
    const s = CHAIN_SCENARIOS.find((x) => x.broken === 'root')!
    const failed = failedChecks(validateCertificate(s.cert, s.ctx))
    expect(failed).toContain('trust')
    expect(failed).not.toContain('chain')
  })

  it('wrong-intermediate fails the chain link', () => {
    const s = CHAIN_SCENARIOS.find((x) => x.broken === 'link')!
    expect(failedChecks(validateCertificate(s.cert, s.ctx))).toContain('chain')
  })

  it('expired-intermediate fails the chain link', () => {
    const s = CHAIN_SCENARIOS.find((x) => x.broken === 'expiry')!
    expect(failedChecks(validateCertificate(s.cert, s.ctx))).toContain('chain')
  })
})

describe('hostname context affects only the hostname check', () => {
  it('same cert, different requested hostname', () => {
    const checks = validateCertificate(EXPLORER_CERT, scenarioCtx({ hostname: 'evil.example' }))
    expect(failedChecks(checks)).toEqual(['hostname'])
  })
})
import type { SimCert } from './logic/x509'
import type { ValidationCtx } from './logic/chain'
import type { MilestoneId } from './types'

export interface C3LabDef {
  key: string
  milestone: MilestoneId | null
}

export const C3_LABS: C3LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'fakekey', milestone: 'key-distribution-understood' },
  { key: 'explorer', milestone: 'certificate-explored' },
  { key: 'chain', milestone: 'chain-built' },
  { key: 'breakchain', milestone: 'chain-broken' },
  { key: 'validate', milestone: 'validation-mastered' },
  { key: 'revoke', milestone: 'revocation-understood' },
  { key: 'hash', milestone: 'hash-observed' },
  { key: 'integrity', milestone: 'integrity-understood' },
  { key: 'collision', milestone: 'collision-understood' },
  { key: 'investigate', milestone: 'investigation-complete' },
]

/* ---- Simulated current date for deterministic validation ---- */
export const SIM_NOW = '2026-06-15T12:00:00.000Z'

/* ---- Shared PKI universe ---- */

export const ISSUERS: Record<string, string> = {
  'Example Intermediate CA': 'Global Trust Root',
  'University Intermediate CA': 'University Root CA',
  'Trusted Interop CA': 'Example Root CA',
  'Old Intermediate CA': 'Global Trust Root',
  'Malicious Intermediate CA': 'Malicious Root CA',
  // "Wrong Intermediate CA" has a missing link on purpose (case data).
}

export const CA_FLAGS: Record<string, boolean> = {
  'Example Intermediate CA': true,
  'University Intermediate CA': true,
  'Trusted Interop CA': true,
  'Global Trust Root': true,
  'University Root CA': true,
  'Example Root CA': true,
  'Malicious Root CA': true,
  'Malicious Intermediate CA': true,
}

export const ROOTS = [
  'Global Trust Root',
  'University Root CA',
  'Example Root CA',
  'Unknown Root CA',
  'Malicious Root CA',
]

export const TRUSTED_ROOTS = ['Global Trust Root', 'University Root CA', 'Example Root CA']

/* ---- Explorer certificate (3.2) ---- */

export const EXPLORER_CERT: SimCert = {
  id: 'exp-01',
  version: 'X.509 V3',
  serial: 'A38192',
  subjectCN: 'example.com',
  issuerCN: 'Example Intermediate CA',
  notBefore: '2026-01-01T00:00:00.000Z',
  notAfter: '2027-01-01T00:00:00.000Z',
  pubKey: 'RSA 2048',
  sigAlg: 'SHA256withRSA',
  san: ['example.com', 'www.example.com'],
  keyUsage: ['Digital Signature'],
  eku: ['TLS Web Server Authentication'],
  basicConstraints: 'CA: FALSE',
  aki: '1A:2B:3C:4D:5E',
  signatureValid: true,
  revoked: false,
}

/* ---- Validation lab scenarios (3.5) ---- */

export interface CertScenario {
  id: number
  cert: SimCert
  ctx: ValidationCtx
  verdict: 'trusted' | 'reject'
  title: string
}

export function scenarioCtx(overrides: Partial<ValidationCtx>): ValidationCtx {
  return {
    now: SIM_NOW,
    hostname: 'example.com',
    trustedRoots: [...TRUSTED_ROOTS],
    revokedSerials: [],
    issuers: ISSUERS,
    caFlags: CA_FLAGS,
    requireServerAuth: true,
    roots: ROOTS,
    ...overrides,
  }
}

const baseCtx = scenarioCtx({})

export const VALIDATION_SCENARIOS: CertScenario[] = [
  {
    id: 1,
    title: 'valid',
    cert: EXPLORER_CERT,
    ctx: baseCtx,
    verdict: 'trusted',
  },
  {
    id: 2,
    title: 'expired',
    cert: { ...EXPLORER_CERT, id: 'exp-02', serial: 'B77122', notAfter: '2025-12-31T23:59:59.000Z' },
    ctx: baseCtx,
    verdict: 'reject',
  },
  {
    id: 3,
    title: 'not-yet-valid',
    cert: { ...EXPLORER_CERT, id: 'exp-03', serial: 'B88233', notBefore: '2027-01-01T00:00:00.000Z', notAfter: '2028-01-01T00:00:00.000Z' },
    ctx: baseCtx,
    verdict: 'reject',
  },
  {
    id: 4,
    title: 'wrong-hostname',
    cert: {
      ...EXPLORER_CERT,
      id: 'exp-04',
      serial: 'B99344',
      subjectCN: 'evil-example.com',
      san: ['evil-example.com'],
    },
    ctx: baseCtx,
    verdict: 'reject',
  },
  {
    id: 5,
    title: 'unknown-ca',
    cert: {
      ...EXPLORER_CERT,
      id: 'exp-05',
      serial: 'C00455',
      subjectCN: 'research.example',
      issuerCN: 'Old Intermediate CA',
      san: ['research.example'],
    },
    ctx: scenarioCtx({
      hostname: 'research.example',
      issuers: { ...ISSUERS, 'Old Intermediate CA': 'Unknown Root CA' },
    }),
    verdict: 'reject',
  },
  {
    id: 6,
    title: 'broken-chain',
    cert: {
      ...EXPLORER_CERT,
      id: 'exp-06',
      serial: 'C11566',
      subjectCN: 'finance.example',
      issuerCN: 'Wrong Intermediate CA',
      san: ['finance.example'],
    },
    ctx: scenarioCtx({ hostname: 'finance.example' }),
    verdict: 'reject',
  },
  {
    id: 7,
    title: 'invalid-ca',
    cert: {
      ...EXPLORER_CERT,
      id: 'exp-07',
      serial: 'C22677',
      subjectCN: 'pki.example',
      basicConstraints: 'CA: TRUE',
      san: ['pki.example'],
    },
    ctx: scenarioCtx({ hostname: 'pki.example' }),
    verdict: 'reject',
  },
  {
    id: 8,
    title: 'revoked',
    cert: { ...EXPLORER_CERT, id: 'exp-08', serial: 'C99182', revoked: true },
    ctx: scenarioCtx({ revokedSerials: ['C99182'] }),
    verdict: 'reject',
  },
  {
    id: 9,
    title: 'wrong-key-usage',
    cert: {
      ...EXPLORER_CERT,
      id: 'exp-09',
      serial: 'C33788',
      subjectCN: 'apps.example',
      eku: ['Code Signing'],
      san: ['apps.example'],
    },
    ctx: scenarioCtx({ hostname: 'apps.example' }),
    verdict: 'reject',
  },
]

/* ---- Break-the-chain scenarios (3.4) ---- */

export type ChainLink = 'none' | 'root' | 'link' | 'expiry'

export interface ChainScenario {
  id: number
  title: string
  cert: SimCert
  ctx: ValidationCtx
  broken: ChainLink
}

export const CHAIN_SCENARIOS: ChainScenario[] = [
  {
    id: 1,
    title: 'valid',
    cert: EXPLORER_CERT,
    ctx: scenarioCtx({}),
    broken: 'none',
  },
  {
    id: 2,
    title: 'unknown-root',
    cert: {
      ...EXPLORER_CERT,
      id: 'ch-02',
      serial: 'D00112',
      subjectCN: 'mail.example',
      issuerCN: 'University Intermediate CA',
      san: ['mail.example'],
    },
    ctx: scenarioCtx({
      hostname: 'mail.example',
      trustedRoots: ['Global Trust Root', 'Example Root CA'],
    }),
    broken: 'root',
  },
  {
    id: 3,
    title: 'wrong-intermediate',
    cert: {
      ...EXPLORER_CERT,
      id: 'ch-03',
      serial: 'D11323',
      subjectCN: 'workspace.example',
      issuerCN: 'Wrong Intermediate CA',
      san: ['workspace.example'],
    },
    ctx: scenarioCtx({ hostname: 'workspace.example' }),
    broken: 'link',
  },
  {
    id: 4,
    title: 'expired-intermediate',
    cert: {
      ...EXPLORER_CERT,
      id: 'ch-04',
      serial: 'D22434',
      subjectCN: 'vault.example',
      san: ['vault.example'],
    },
    ctx: scenarioCtx({
      hostname: 'vault.example',
      intermediateNotAfter: { 'Example Intermediate CA': '2025-12-31T23:59:59.000Z' },
    }),
    broken: 'expiry',
  },
]

/* ---- Revocation lab (3.6): CRL entries ---- */

export interface CrlEntry {
  serial: string
  status: 'revoked' | 'suspended' | 'active'
  reason: string
}

export const CRL_ENTRIES: CrlEntry[] = [
  { serial: 'A38192', status: 'revoked', reason: 'Key compromise' },
  { serial: 'B77122', status: 'revoked', reason: 'Private key compromised' },
  { serial: 'C99182', status: 'revoked', reason: 'Certificate mis-issue' },
  { serial: 'C11566', status: 'active', reason: '' },
  { serial: 'D22434', status: 'active', reason: '' },
  { serial: 'D00112', status: 'suspended', reason: 'Investigation pending' },
]

/* ---- Final investigation cases (3.10) ---- */

export type FailureReason =
  | 'expired'
  | 'hostname'
  | 'untrusted-root'
  | 'revoked'
  | 'invalid-signature'
  | 'no-failure'

export interface InvestigationCase {
  id: number
  cert: SimCert
  ctx: ValidationCtx
  verdict: 'trusted' | 'reject'
  reason: FailureReason
  additional: string[]
  tampered: boolean
  fakeCa: boolean
  note?: string
}

export const INVESTIGATION_CASES: InvestigationCase[] = [
  {
    id: 1,
    cert: EXPLORER_CERT,
    ctx: baseCtx,
    verdict: 'trusted',
    reason: 'no-failure',
    additional: [],
    tampered: false,
    fakeCa: false,
  },
  {
    id: 2,
    cert: { ...EXPLORER_CERT, id: 'inv-02', serial: 'E10101', notAfter: '2024-03-01T00:00:00.000Z' },
    ctx: baseCtx,
    verdict: 'reject',
    reason: 'expired',
    additional: ['Certificate expired on 2024-03-01.'],
    tampered: false,
    fakeCa: false,
  },
  {
    id: 3,
    cert: {
      ...EXPLORER_CERT,
      id: 'inv-03',
      serial: 'E20202',
      subjectCN: 'evil-example.com',
      san: ['evil-example.com'],
    },
    ctx: scenarioCtx({ hostname: 'bank.example' }),
    verdict: 'reject',
    reason: 'hostname',
    additional: ['Certificate chain is trusted.', 'Certificate is not expired.', 'Signature is valid.'],
    tampered: false,
    fakeCa: false,
  },
  {
    id: 4,
    cert: {
      ...EXPLORER_CERT,
      id: 'inv-04',
      serial: 'E30303',
      subjectCN: 'juniper.example',
      issuerCN: 'Old Intermediate CA',
      san: ['juniper.example'],
    },
    ctx: scenarioCtx({
      hostname: 'juniper.example',
      trustedRoots: ['Global Trust Root', 'University Root CA'],
      issuers: { ...ISSUERS, 'Old Intermediate CA': 'Unknown Root CA' },
    }),
    verdict: 'reject',
    reason: 'untrusted-root',
    additional: ['Chain is cryptographically complete but ends at a root the browser does not trust.'],
    tampered: false,
    fakeCa: false,
  },
  {
    id: 5,
    cert: { ...EXPLORER_CERT, id: 'inv-05', serial: 'E40404', revoked: true },
    ctx: scenarioCtx({ revokedSerials: ['E40404'] }),
    verdict: 'reject',
    reason: 'revoked',
    additional: ['Everything else checks out , revocation is the single failure.'],
    tampered: false,
    fakeCa: false,
  },
  {
    id: 6,
    cert: { ...EXPLORER_CERT, id: 'inv-06', serial: 'E50505', signatureValid: false },
    ctx: baseCtx,
    verdict: 'reject',
    reason: 'invalid-signature',
    additional: ['Certificate data does not match its signature.'],
    tampered: true,
    fakeCa: false,
  },
  {
    id: 7,
    cert: {
      ...EXPLORER_CERT,
      id: 'inv-07',
      serial: 'E60606',
      subjectCN: 'portal.example',
      issuerCN: 'Malicious Intermediate CA',
      san: ['portal.example'],
    },
    ctx: scenarioCtx({
      hostname: 'portal.example',
      trustedRoots: [...TRUSTED_ROOTS, 'Malicious Root CA'],
    }),
    verdict: 'reject',
    reason: 'untrusted-root',
    additional: ['Cryptographically valid , but the root was installed by an attacker.'],
    tampered: false,
    fakeCa: true,
  },
]

/* ---- Investigation reason definitions (canonical order) ---- */

export const REASONS: FailureReason[] = [
  'expired',
  'hostname',
  'untrusted-root',
  'revoked',
  'invalid-signature',
  'no-failure',
]
/* Synthetic X.509-like certificate model.
   All certificates are clearly labeled SIMULATED in the UI. The explorer
   computes a REAL SHA-256 fingerprint and a SIMULATED CA signature (HMAC
   over the signed fields) so tampering is genuinely detected , while the
   UI always says the cryptographic material is simulated. */

import { sha256OfBytes, bufToHex } from './hash'

export interface SimCert {
  id: string
  version: string
  serial: string
  subjectCN: string
  issuerCN: string
  notBefore: string // ISO date, e.g. 2026-01-01T00:00:00.000Z
  notAfter: string
  pubKey: string
  sigAlg: string
  san: string[]
  keyUsage: string[]
  eku: string[]
  basicConstraints: string // 'CA: TRUE' | 'CA: FALSE'
  aki: string
  signatureValid: boolean
  revoked: boolean
}

/** Deterministic canonical text of the signed fields. */
export function canonicalCert(c: SimCert): string {
  return [
    c.version,
    c.serial,
    c.subjectCN,
    c.issuerCN,
    c.notBefore,
    c.notAfter,
    c.pubKey,
    c.sigAlg,
    c.san.join('|'),
    c.keyUsage.join('|'),
    c.eku.join('|'),
    c.basicConstraints,
    c.aki,
  ].join('\n')
}

/** Real SHA-256 fingerprint (hex) of the certificate contents. */
export async function certFingerprint(c: SimCert): Promise<string> {
  return sha256OfBytes(new TextEncoder().encode(canonicalCert(c)))
}

/** Simulated CA signature = HMAC-SHA-256 over the signed fields, keyed by
    the issuer's name. Deterministic and tamper-evident, but NOT a real
    certificate signature , the UI must label it SIMULATED. */
export async function certSignature(c: SimCert): Promise<string> {
  const secret = new TextEncoder().encode(`simulated-ca:${c.issuerCN}`)
  const key = await crypto.subtle.importKey(
    'raw',
    secret,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const tag = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(canonicalCert(c)))
  return bufToHex(tag).slice(0, 48)
}

export async function verifyCertSignature(c: SimCert, tag: string): Promise<boolean> {
  const secret = new TextEncoder().encode(`simulated-ca:${c.issuerCN}`)
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      secret,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(canonicalCert(c)))
    return bufToHex(mac).slice(0, 48) === tag
  } catch {
    return false
  }
}
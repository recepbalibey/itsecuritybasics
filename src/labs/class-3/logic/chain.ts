/* Deterministic certificate validation engine.
   Pure and synchronous (signature validity is scenario data; the explorer
   separately demonstrates live tamper detection with HMAC). */

import type { SimCert } from './x509'

export type CheckId =
  | 'signature'
  | 'validity'
  | 'hostname'
  | 'chain'
  | 'trust'
  | 'constraints'
  | 'keyUsage'
  | 'revocation'

export interface CheckResult {
  id: CheckId
  ok: boolean
  detail: string
}

export interface ValidationCtx {
  now: string // ISO date string
  hostname: string
  trustedRoots: string[]
  revokedSerials: string[]
  /** CN → issuer CN. Root CAs have no entry. */
  issuers: Record<string, string>
  /** CN → CA:TRUE. Intermediates must be CA-capable. */
  caFlags: Record<string, boolean>
  requireServerAuth?: boolean
  /** CN → expiry. Lets scenarios model an expired intermediate. */
  intermediateNotAfter?: Record<string, string>
  /** Names of the top-level CAs in this simulated universe. */
  roots: string[]
}

/** Resolve an issuer chain upward from a given CN to its top-level root.
    Returns issuer..root (excluding the starting CN) or null on a cycle. */
export function buildUpward(cn: string, issuers: Record<string, string>): string[] | null {
  const path: string[] = []
  const seen = new Set<string>()
  let cur = cn
  for (;;) {
    const issuer = issuers[cur]
    if (!issuer || issuer === cur) return path.length >= 1 ? path : null
    if (seen.has(issuer)) return null // cycle , not a valid chain
    seen.add(issuer)
    path.push(issuer)
    cur = issuer
  }
}

/** Build leaf..root for a leaf CN (leaf resolved via the issuers map too). */
export function buildChain(leafCN: string, issuers: Record<string, string>): string[] | null {
  const issuer = issuers[leafCN]
  if (!issuer) return null
  const up = buildUpward(issuer, issuers)
  return up ? [leafCN, issuer, ...up] : null
}

/** Basic hostname match (exact + single-label `*.` wildcard). */
export function hostnameMatches(hostname: string, san: string[]): boolean {
  const h = hostname.toLowerCase()
  return san.some((name) => {
    const n = name.toLowerCase()
    if (n === h) return true
    if (n.startsWith('*.')) {
      const suffix = n.slice(1)
      return h.endsWith(suffix) && !h.slice(0, h.length - suffix.length).includes('.')
    }
    return false
  })
}

export function validateCertificate(cert: SimCert, ctx: ValidationCtx): CheckResult[] {
  const up = buildUpward(cert.issuerCN, ctx.issuers)
  const chain = up
    ? [cert.subjectCN, cert.issuerCN, ...up]
    : ctx.roots.includes(cert.issuerCN)
      ? [cert.subjectCN, cert.issuerCN]
      : null
  const root = chain ? chain[chain.length - 1] : null
  const now = new Date(ctx.now).getTime()
  const notBefore = new Date(cert.notBefore).getTime()
  const notAfter = new Date(cert.notAfter).getTime()

  const checks: CheckResult[] = []

  checks.push({
    id: 'signature',
    ok: cert.signatureValid,
    detail: cert.signatureValid
      ? 'signed by issuer'
      : 'data does not match the CA signature',
  })

  checks.push({
    id: 'validity',
    ok: now >= notBefore && now <= notAfter,
    detail: now >= notBefore && now <= notAfter
      ? 'now within Not Before / Not After'
      : now < notBefore
        ? 'certificate not yet valid'
        : 'certificate expired',
  })

  const hostOk = hostnameMatches(ctx.hostname, cert.san)
  checks.push({
    id: 'hostname',
    ok: hostOk,
    detail: hostOk
      ? 'hostname found in SAN'
      : `“${ctx.hostname}” not in SAN`,
  })

  const intermediatesValid = chain
    ? chain.slice(1).every((cn) => {
        const expiry = ctx.intermediateNotAfter?.[cn]
        return !expiry || new Date(expiry).getTime() >= now
      })
    : false
  const chainOk =
    chain !== null &&
    ctx.roots.includes(root ?? '') &&
    intermediatesValid
  checks.push({
    id: 'chain',
    ok: chainOk,
    detail: chainOk
      ? `${chain?.length ?? 0} certificate(s) link leaf → a root`
      : 'a link in the chain is broken or an intermediate is invalid',
  })

  checks.push({
    id: 'trust',
    ok: root !== null && ctx.trustedRoots.includes(root),
    detail: root === null
      ? 'no root reachable'
      : ctx.trustedRoots.includes(root)
        ? `root ${root} is a trust anchor`
        : `root ${root} is not in the trust store`,
  })

  // Constraints: every intermediate must be CA-capable, and the leaf must
  // be CA:FALSE.
  const chainCaOk = chain
    ? chain.slice(1, -1).every((cn) => ctx.caFlags[cn] === true) &&
      !cert.basicConstraints.includes('TRUE')
    : false
  checks.push({
    id: 'constraints',
    ok: chainCaOk,
    detail: chainCaOk
      ? 'CA constraints respected (intermediates CA:TRUE, leaf CA:FALSE)'
      : 'a certificate is used as a CA it is not allowed to be',
  })

  const serverAuth = ctx.requireServerAuth ?? true
  const usageOk = cert.eku.includes('TLS Web Server Authentication') && cert.keyUsage.includes('Digital Signature')
  checks.push({
    id: 'keyUsage',
    ok: !serverAuth || usageOk,
    detail: usageOk
      ? 'key usage permits TLS web server authentication'
      : 'key usage / EKU does not permit this operation',
  })

  const revoked = ctx.revokedSerials.includes(cert.serial)
  checks.push({
    id: 'revocation',
    ok: !revoked,
    detail: revoked ? 'certificate is revoked' : 'certificate not revoked',
  })

  return checks
}

export type Verdict = 'trusted' | 'reject'

export function verdictOf(checks: CheckResult[]): Verdict {
  return checks.every((c) => c.ok) ? 'trusted' : 'reject'
}

/** Names of the checks that failed, for feedback. */
export function failedChecks(checks: CheckResult[]): CheckId[] {
  return checks.filter((c) => !c.ok).map((c) => c.id)
}
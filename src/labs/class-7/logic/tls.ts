/* Class 7 , TLS handshake and certificate validation */

export interface TlsStep {
  id: number
  from: 'client' | 'server'
  message: string
  description: string
  vulnerable: boolean
}

export const TLS_HANDSHAKE: TlsStep[] = [
  { id: 1, from: 'client', message: 'ClientHello', description: 'Client sends supported cipher suites and a random number.', vulnerable: false },
  { id: 2, from: 'server', message: 'ServerHello', description: 'Server selects the cipher suite and sends its random number.', vulnerable: false },
  { id: 3, from: 'server', message: 'Certificate', description: 'Server sends its certificate chain for authentication.', vulnerable: true },
  { id: 4, from: 'client', message: 'Certificate Validation', description: 'Client validates the certificate: hostname, expiry, signature, trust chain.', vulnerable: true },
  { id: 5, from: 'client', message: 'Key Exchange', description: 'Client and server establish a shared session key using key exchange.', vulnerable: false },
  { id: 6, from: 'client', message: 'Finished', description: 'Both sides confirm the handshake is complete.', vulnerable: false },
  { id: 7, from: 'client', message: 'Encrypted Application Data', description: 'All subsequent traffic is encrypted with the session key.', vulnerable: false },
]

export interface TlsValidationCase {
  id: string
  hostname: string
  certSAN: string
  certValid: boolean
  trustedChain: boolean
  expectedDecision: 'ACCEPT' | 'REJECT'
  reason: string
}

export const TLS_CASES: TlsValidationCase[] = [
  { id: 'A', hostname: 'bank.example', certSAN: 'bank.example', certValid: true, trustedChain: true, expectedDecision: 'ACCEPT', reason: 'All checks pass' },
  { id: 'B', hostname: 'bank.example', certSAN: 'evil.example', certValid: true, trustedChain: true, expectedDecision: 'REJECT', reason: 'Hostname mismatch' },
  { id: 'C', hostname: 'portal.nova.example', certSAN: 'portal.nova.example', certValid: false, trustedChain: true, expectedDecision: 'REJECT', reason: 'Certificate expired' },
  { id: 'D', hostname: 'portal.nova.example', certSAN: 'portal.nova.example', certValid: true, trustedChain: false, expectedDecision: 'REJECT', reason: 'Untrusted issuer' },
]

export function checkTlsValidation(guess: 'ACCEPT' | 'REJECT', actual: 'ACCEPT' | 'REJECT'): { correct: boolean; reason: string } {
  return { correct: guess === actual, reason: guess === actual ? 'Correct decision' : 'Not quite' }
}

export interface MitmCheck {
  id: string
  label: string
  enabled: boolean
}

export function mitmOutcome(checks: MitmCheck[], eveFakeHostname: boolean, eveFakeCert: boolean): { blocked: boolean; failedChecks: string[] } {
  const failed: string[] = []
  const hostnameCheck = checks.find((c) => c.id === 'hostname')
  const signatureCheck = checks.find((c) => c.id === 'signature')
  const expiryCheck = checks.find((c) => c.id === 'expiry')
  const trustCheck = checks.find((c) => c.id === 'trust')

  if (hostnameCheck?.enabled && eveFakeHostname) failed.push('hostname')
  if (signatureCheck?.enabled && eveFakeCert) failed.push('signature')
  if (expiryCheck?.enabled && eveFakeCert) failed.push('expiry')
  if (trustCheck?.enabled && eveFakeCert) failed.push('trust')

  return { blocked: failed.length > 0, failedChecks: failed }
}
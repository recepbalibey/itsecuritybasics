/* Class 7 , Protocol selection engine */

export type ProtocolChoice = 'TLS' | 'IPsec' | 'SSH' | 'OpenPGP' | 'S/MIME' | 'VPN'

export interface ProtocolScenario {
  id: string
  description: string
  correct: ProtocolChoice
  explanation: string
}

export const PROTOCOL_SCENARIOS: ProtocolScenario[] = [
  { id: 's1', description: 'Secure a website connection between a browser and web server.', correct: 'TLS', explanation: 'TLS secures application-layer communication, commonly used for HTTPS website connections.' },
  { id: 's2', description: 'Connect two corporate networks securely over the Internet.', correct: 'IPsec', explanation: 'IPsec can build a site-to-site tunnel connecting two networks securely, commonly used for corporate VPNs.' },
  { id: 's3', description: 'Administratively access a Linux server remotely.', correct: 'SSH', explanation: 'SSH provides encrypted remote shell access and administration for servers.' },
  { id: 's4', description: 'Send an encrypted corporate email with certificate-based identity.', correct: 'S/MIME', explanation: 'S/MIME uses certificates and commonly integrates with organizational PKI for enterprise email.' },
  { id: 's5', description: 'Send an encrypted message using independently managed public keys.', correct: 'OpenPGP', explanation: 'OpenPGP supports user-controlled public key encryption and signatures without central CA dependency.' },
  { id: 's6', description: 'Protect traffic from a laptop to a remote VPN gateway.', correct: 'VPN', explanation: 'VPN creates a protected tunnel from the client to the VPN endpoint, shielding traffic from intermediate networks.' },
  { id: 's7', description: 'Protect communication at the IP layer between two network endpoints.', correct: 'IPsec', explanation: 'IPsec operates at the IP layer and can protect all traffic between two endpoints at the network level.' },
  { id: 's8', description: 'Verify the integrity and origin of a software package distributed online.', correct: 'OpenPGP', explanation: 'OpenPGP signatures are commonly used to verify software authenticity through developer public keys.' },
]

export function checkProtocol(scenarioId: string, guess: ProtocolChoice): { correct: boolean; explanation: string } {
  const s = PROTOCOL_SCENARIOS.find((x) => x.id === scenarioId)
  if (!s) return { correct: false, explanation: '' }
  return { correct: guess === s.correct, explanation: s.explanation }
}

/* ---- SSH host key ---- */

export interface SshHostKeyScenario {
  id: string
  expectedFingerprint: string
  presentedFingerprint: string
  isAttack: boolean
  correctAction: 'trust' | 'reject'
  explanation: string
}

export const SSH_SCENARIOS: SshHostKeyScenario[] = [
  { id: 'ssh1', expectedFingerprint: 'SHA256:ABC12...', presentedFingerprint: 'SHA256:ABC12...', isAttack: false, correctAction: 'trust', explanation: 'The fingerprint matches. This is likely the legitimate server.' },
  { id: 'ssh2', expectedFingerprint: 'SHA256:ABC12...', presentedFingerprint: 'SHA256:XYZ98...', isAttack: true, correctAction: 'reject', explanation: 'The fingerprint has changed unexpectedly. This could indicate a MITM attack or a legitimate server change. Verify through a trusted channel before trusting.' },
]

export function checkSshHostKey(scenario: SshHostKeyScenario, action: 'trust' | 'reject'): { correct: boolean; explanation: string } {
  return { correct: action === scenario.correctAction, explanation: scenario.explanation }
}

/* ---- PGP/SMIME ---- */

export type PGPOperation = 'sign' | 'encrypt' | 'sign-encrypt'

export interface PgpKeyPair {
  publicKey: string
  privateKey: string
}

export function pgpResult(
  operation: PGPOperation,
  _senderKey: PgpKeyPair,
  recipientKey: PgpKeyPair | null,
  message: string,
): {
  transported: string
  integrityVerified: boolean
  canDecrypt: boolean
  signerVerified: boolean
} {
  const result = {
    transported: '',
    integrityVerified: false,
    canDecrypt: false,
    signerVerified: false,
  }

  if (operation === 'sign') {
    result.transported = `${message}\n[SIGNED by sender key]`
    result.integrityVerified = true
    result.signerVerified = true
  } else if (operation === 'encrypt' && recipientKey) {
    result.transported = `[ENCRYPTED for recipient]`
    result.canDecrypt = true
  } else if (operation === 'sign-encrypt' && recipientKey) {
    result.transported = `[ENCRYPTED + SIGNED]`
    result.integrityVerified = true
    result.canDecrypt = true
    result.signerVerified = true
  } else {
    result.transported = message
  }

  return result
}

export interface SmimeScenario {
  id: string
  type: ProtocolChoice
  trustModel: string
  keyDistribution: string
  typicalEnv: string
}

export const PGP_VS_SMIME_COMPARISON = {
  pgp: { trustModel: 'Web of trust / user-managed', keyDistribution: 'Keyservers or direct exchange', typicalEnv: 'Individual users, open-source communities' },
  smime: { trustModel: 'Hierarchical CA', keyDistribution: 'Organizational PKI', typicalEnv: 'Enterprise, corporate email' },
}

/* ---- Misconception check ---- */

export interface MisconceptionStatement {
  id: string
  statement: string
  correct: boolean
  explanation: string
}

export const MISCONCEPTIONS: MisconceptionStatement[] = [
  { id: 'm1', statement: 'HTTPS means the website itself is trustworthy.', correct: false, explanation: 'TLS protects the connection. It does not guarantee the website is honest or safe.' },
  { id: 'm2', statement: 'A VPN makes you anonymous.', correct: false, explanation: 'A VPN encrypts traffic and changes where it exits the network. The VPN provider can still see your traffic.' },
  { id: 'm3', statement: 'SSH is encrypted.', correct: true, explanation: 'SSH encrypts communication. However, proper host-key verification and authentication are also essential.' },
  { id: 'm4', statement: 'A certificate is the same thing as a public key.', correct: false, explanation: 'A certificate contains a public key plus identity information, validity, and a CA signature.' },
  { id: 'm5', statement: 'Encryption automatically proves who sent the message.', correct: false, explanation: 'Encryption provides confidentiality. Digital signatures are needed for origin authentication.' },
  { id: 'm6', statement: 'Digital signatures can provide integrity and origin authentication.', correct: true, explanation: 'When correctly implemented with appropriate trust assumptions, digital signatures provide integrity and origin evidence.' },
  { id: 'm7', statement: 'IPsec is only useful for web traffic.', correct: false, explanation: 'IPsec operates at the IP layer and can protect any IP traffic between endpoints.' },
  { id: 'm8', statement: 'TLS can provide confidentiality and integrity for application traffic.', correct: true, explanation: 'TLS provides both confidentiality and integrity when correctly configured.' },
]
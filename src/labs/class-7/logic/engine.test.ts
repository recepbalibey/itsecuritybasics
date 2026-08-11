import { describe, expect, it } from 'vitest'
import { sendMessage, checkChannelAnswer, missingProperties } from './channel'
import { mitmOutcome, checkTlsValidation, TLS_CASES } from './tls'
import { checkProtocol, checkSshHostKey, SSH_SCENARIOS, pgpResult, MISCONCEPTIONS } from './protocol'

describe('channel simulation', () => {
  it('plaintext allows attacker to read and modify', () => {
    const r = sendMessage('plaintext', 'Transfer 500', 'modify', 'Transfer 500 to Eve')
    expect(r.attackerView).toBe('Transfer 500')
    expect(r.message).toBe('Transfer 500 to Eve')
    expect(r.tamperDetected).toBe(false)
  })

  it('encrypted hides content', () => {
    const r = sendMessage('encrypted', 'Transfer 500', 'observe')
    expect(r.attackerView).toBe('[ENCRYPTED]')
    expect(r.properties).toContain('confidentiality')
  })

  it('integrity detects modification', () => {
    const r = sendMessage('integrity', 'Transfer 500', 'modify', 'Transfer 500 to Eve')
    expect(r.tamperDetected).toBe(true)
  })

  it('block prevents delivery', () => {
    const r = sendMessage('plaintext', 'Transfer 500', 'block')
    expect(r.delivered).toBe(false)
  })

  it('missing properties are all three for plaintext', () => {
    expect(missingProperties('plaintext')).toEqual(['confidentiality', 'integrity', 'authentication'])
  })

  it('channel answer requires all three', () => {
    expect(checkChannelAnswer(['confidentiality', 'integrity', 'authentication']).correct).toBe(true)
    expect(checkChannelAnswer(['confidentiality']).correct).toBe(false)
  })
})

describe('TLS / MITM', () => {
  it('validates correct certificate matches', () => {
    expect(checkTlsValidation('ACCEPT', 'ACCEPT').correct).toBe(true)
  })

  it('TLS cases cover accept and reject', () => {
    expect(TLS_CASES.length).toBe(4)
    expect(TLS_CASES[0].expectedDecision).toBe('ACCEPT')
    expect(TLS_CASES[1].expectedDecision).toBe('REJECT')
  })

  it('MITM blocked when hostname check enabled and fake hostname present', () => {
    const checks = [{ id: 'hostname', label: 'Hostname', enabled: true }, { id: 'signature', label: 'Signature', enabled: false }, { id: 'expiry', label: 'Expiry', enabled: false }, { id: 'trust', label: 'Trust', enabled: false }]
    expect(mitmOutcome(checks, true, false).blocked).toBe(true)
  })

  it('MITM passes when no checks enabled', () => {
    const checks = [{ id: 'hostname', label: 'Hostname', enabled: false }, { id: 'signature', label: 'Sig', enabled: false }, { id: 'expiry', label: 'Exp', enabled: false }, { id: 'trust', label: 'Trust', enabled: false }]
    expect(mitmOutcome(checks, true, true).blocked).toBe(false)
  })
})

describe('protocol selection', () => {
  it('matches TLS for website scenario', () => {
    expect(checkProtocol('s1', 'TLS').correct).toBe(true)
  })

  it('rejects wrong protocol', () => {
    expect(checkProtocol('s1', 'SSH').correct).toBe(false)
  })
})

describe('SSH host key', () => {
  it('detects fingerprint mismatch attack', () => {
    const s = SSH_SCENARIOS[1]
    expect(checkSshHostKey(s, 'reject').correct).toBe(true)
  })

  it('trusts matching fingerprint', () => {
    const s = SSH_SCENARIOS[0]
    expect(checkSshHostKey(s, 'trust').correct).toBe(true)
  })
})

describe('PGP operations', () => {
  const sender = { publicKey: 'sender-pub', privateKey: 'sender-priv' }
  const recipient = { publicKey: 'rec-pub', privateKey: 'rec-priv' }

  it('sign provides integrity and signer verification', () => {
    const r = pgpResult('sign', sender, null, 'Hello')
    expect(r.integrityVerified).toBe(true)
    expect(r.signerVerified).toBe(true)
  })

  it('encrypt allows decryption by recipient', () => {
    const r = pgpResult('encrypt', sender, recipient, 'Hello')
    expect(r.canDecrypt).toBe(true)
  })

  it('sign+encrypt provides all properties', () => {
    const r = pgpResult('sign-encrypt', sender, recipient, 'Hello')
    expect(r.integrityVerified).toBe(true)
    expect(r.canDecrypt).toBe(true)
    expect(r.signerVerified).toBe(true)
  })
})

describe('misconceptions', () => {
  it('has 8 statements', () => {
    expect(MISCONCEPTIONS.length).toBe(8)
  })

  it('HTTPS trust is false', () => {
    expect(MISCONCEPTIONS[0].correct).toBe(false)
  })

  it('VPN anonymity is false', () => {
    expect(MISCONCEPTIONS[1].correct).toBe(false)
  })
})
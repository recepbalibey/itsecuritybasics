import { describe, expect, it } from 'vitest'
import {
  aesDecrypt,
  aesEncrypt,
  bufToB64,
  bufToHex,
  b64ToBuf,
  ecdsaGenerate,
  ecdsaSign,
  ecdsaVerify,
  generateAesKey,
  hexToBuf,
  hmacSign,
  hmacVerify,
  hybridDecrypt,
  hybridEncrypt,
  randomBytes,
  rsaGenerate,
  sha256,
} from './web'

describe('encoding helpers', () => {
  it('converts hex to bytes and back', () => {
    const buf = hexToBuf('00ff2a')
    expect(new Uint8Array(buf)).toEqual(new Uint8Array([0, 255, 42]))
    expect(bufToHex(buf)).toBe('00ff2a')
  })

  it('ignores non-hex noise and requires even length', () => {
    expect(bufToHex(hexToBuf('0a 0a'))).toBe('0a0a')
    expect(() => hexToBuf('0ab')).toThrow()
  })

  it('round-trips base64', () => {
    const bytes = new Uint8Array([104, 101, 108, 108, 111, 0, 255])
    expect(new Uint8Array(b64ToBuf(bufToB64(bytes.buffer)))).toEqual(bytes)
  })

  it('produces random bytes of the requested length', () => {
    const a = randomBytes(16)
    const b = randomBytes(16)
    expect(a).toHaveLength(16)
    expect(b).toHaveLength(16)
    expect(bufToHex(a.buffer)).not.toBe(bufToHex(b.buffer))
  })
})

describe('SHA-256', () => {
  it('matches the published test vector for "abc"', async () => {
    expect(await sha256('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('is deterministic and sensitive to input', async () => {
    expect(await sha256('hello')).toBe(await sha256('hello'))
    expect(await sha256('hello')).not.toBe(await sha256('hello!'))
  })

  it('returns 64 lowercase hex characters', async () => {
    expect(await sha256('anything')).toMatch(/^[0-9a-f]{64}$/)
  })
})

describe('AES-GCM-256', () => {
  it('generates 256-bit keys (64 hex chars)', async () => {
    expect(await generateAesKey()).toMatch(/^[0-9a-f]{64}$/)
  })

  it('round-trips encrypt → decrypt', async () => {
    const key = await generateAesKey()
    const { ivHex, ctHex } = await aesEncrypt('attack at dawn', key)
    expect(await aesDecrypt(key, ivHex, ctHex)).toBe('attack at dawn')
  })

  it('uses a fresh IV so the same plaintext never encrypts identically', async () => {
    const key = await generateAesKey()
    const a = await aesEncrypt('same message', key)
    const b = await aesEncrypt('same message', key)
    expect(a.ivHex).not.toBe(b.ivHex)
    expect(a.ctHex).not.toBe(b.ctHex)
  })

  it('detects tampering: decryption rejects a modified ciphertext', async () => {
    const key = await generateAesKey()
    const { ctHex, ivHex } = await aesEncrypt('transfer 100', key)
    const flipped =
      ctHex.slice(0, -2) + (parseInt(ctHex.slice(-2), 16) ^ 0x01).toString(16).padStart(2, '0')
    await expect(aesDecrypt(key, ivHex, flipped)).rejects.toThrow()
  })

  it('rejects a wrong key', async () => {
    const keyA = await generateAesKey()
    const keyB = await generateAesKey()
    const { ctHex, ivHex } = await aesEncrypt('classified', keyA)
    await expect(aesDecrypt(keyB, ivHex, ctHex)).rejects.toThrow()
  })
})

describe('HMAC-SHA-256', () => {
  it('signs deterministically and verifies', async () => {
    const secret = '00'.repeat(32)
    const mac = await hmacSign(secret, 'hello')
    expect(mac).toBe(await hmacSign(secret, 'hello'))
    expect(await hmacVerify(secret, 'hello', mac)).toBe(true)
  })

  it('rejects a modified message', async () => {
    const secret = '00'.repeat(32)
    const mac = await hmacSign(secret, 'hello')
    expect(await hmacVerify(secret, 'HELLO', mac)).toBe(false)
  })

  it('rejects a mac made with a different key', async () => {
    const mac = await hmacSign('00'.repeat(32), 'hello')
    expect(await hmacVerify('ff'.repeat(32), 'hello', mac)).toBe(false)
  })
})

describe('ECDSA P-256', () => {
  it('signs and verifies a message', async () => {
    const pair = await ecdsaGenerate()
    const sig = await ecdsaSign(pair.privateJwk, 'authorize payment')
    expect(await ecdsaVerify(pair.publicJwk, 'authorize payment', sig)).toBe(true)
  })

  it('fails to verify a tampered message', async () => {
    const pair = await ecdsaGenerate()
    const sig = await ecdsaSign(pair.privateJwk, 'authorize payment')
    expect(await ecdsaVerify(pair.publicJwk, 'authorize 900', sig)).toBe(false)
  })

  it('cannot be forged with another key', async () => {
    const alice = await ecdsaGenerate()
    const mallory = await ecdsaGenerate()
    const sig = await ecdsaSign(mallory.privateJwk, 'hello')
    expect(await ecdsaVerify(alice.publicJwk, 'hello', sig)).toBe(false)
  })
})

describe('hybrid RSA-OAEP + AES-GCM', () => {
  it('round-trips through the wrapped session key', async () => {
    const rsa = await rsaGenerate()
    const cipher = await hybridEncrypt('the payroll file', rsa.publicJwk)
    expect(await hybridDecrypt(cipher, rsa.privateJwk)).toBe('the payroll file')
  })

  it('carries a full RSA-2048 ciphertext, not the raw AES key', async () => {
    const rsa = await rsaGenerate()
    const cipher = await hybridEncrypt('secret', rsa.publicJwk)
    // RSA-2048 always produces 256 bytes of ciphertext; a raw 256-bit AES
    // key would be just 32 bytes , the wrapped blob is not the key itself.
    expect(b64ToBuf(cipher.wrappedKey).byteLength).toBe(256)
    expect(cipher.ctHex).toMatch(/^[0-9a-f]+$/)
  })

  it('fails to unwrap with the wrong private key', async () => {
    const bob = await rsaGenerate()
    const eve = await rsaGenerate()
    const cipher = await hybridEncrypt('secret', bob.publicJwk)
    await expect(hybridDecrypt(cipher, eve.privateJwk)).rejects.toThrow()
  })
})
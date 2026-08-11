/* Web Crypto API wrappers.
   All real cryptographic operations use the browser-native Web Crypto API.
   Nothing here implements a modern primitive from scratch. */

const utf8 = new TextEncoder()
const utf8d = new TextDecoder()

export function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function hexToBuf(hex: string): ArrayBuffer {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '')
  if (clean.length % 2 !== 0) throw new Error('hex value must have an even number of characters')
  const bytes = new Uint8Array(new ArrayBuffer(clean.length / 2))
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return bytes.buffer
}

export function bufToB64(buf: ArrayBuffer): string {
  let s = ''
  const bytes = new Uint8Array(buf)
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(s)
}

export function b64ToBuf(b64: string): ArrayBuffer {
  const bin = atob(b64.trim())
  const bytes = new Uint8Array(new ArrayBuffer(bin.length))
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer
}

export function randomBytes(n: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(n))
  crypto.getRandomValues(bytes)
  return bytes
}

/* ---- AES-GCM ---- */

export interface AesResult {
  keyHex: string
  ivHex: string
  ctHex: string
}

export async function generateAesKey(): Promise<string> {
  return bufToHex(randomBytes(32).buffer)
}

export async function aesEncrypt(
  plaintext: string,
  keyHex: string,
  ivHex?: string,
): Promise<AesResult> {
  const iv = ivHex ? hexToBuf(ivHex) : randomBytes(12).buffer
  const key = await crypto.subtle.importKey('raw', hexToBuf(keyHex), 'AES-GCM', false, ['encrypt'])
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    utf8.encode(plaintext),
  )
  return { keyHex, ivHex: bufToHex(iv), ctHex: bufToHex(ct) }
}

export async function aesDecrypt(
  keyHex: string,
  ivHex: string,
  ctHex: string,
): Promise<string> {
  const key = await crypto.subtle.importKey('raw', hexToBuf(keyHex), 'AES-GCM', false, ['decrypt'])
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: hexToBuf(ivHex) },
    key,
    hexToBuf(ctHex),
  )
  return utf8d.decode(plain)
}

/* ---- SHA-256 ---- */

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', utf8.encode(text))
  return bufToHex(digest)
}

export async function sha256Buf(buf: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return bufToHex(digest)
}

/* ---- HMAC (SHA-256) ---- */

export async function hmacSign(secretHex: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    hexToBuf(secretHex),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, utf8.encode(message))
  return bufToHex(sig)
}

export async function hmacVerify(secretHex: string, message: string, macHex: string): Promise<boolean> {
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      hexToBuf(secretHex),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    return await crypto.subtle.verify('HMAC', key, hexToBuf(macHex), utf8.encode(message))
  } catch {
    return false
  }
}

/* ---- ECDSA (P-256, SHA-256) ---- */

export interface EcdsaKeyPair {
  publicJwk: JsonWebKey
  privateJwk: JsonWebKey
}

export async function ecdsaGenerate(): Promise<EcdsaKeyPair> {
  const pair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  )
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
  const privateJwk = await crypto.subtle.exportKey('jwk', pair.privateKey)
  return { publicJwk, privateJwk }
}

export async function ecdsaSign(jwk: JsonWebKey, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    utf8.encode(message),
  )
  return bufToB64(sig)
}

export async function ecdsaVerify(jwk: JsonWebKey, message: string, sigB64: string): Promise<boolean> {
  try {
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    return await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      b64ToBuf(sigB64),
      utf8.encode(message),
    )
  } catch {
    return false
  }
}

/* ---- Hybrid: RSA-OAEP wraps an AES session key ---- */

export interface RsaKeyPair {
  publicJwk: JsonWebKey
  privateJwk: JsonWebKey
}

export async function rsaGenerate(): Promise<RsaKeyPair> {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['encrypt', 'decrypt'],
  )
  const publicJwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
  const privateJwk = await crypto.subtle.exportKey('jwk', pair.privateKey)
  return { publicJwk, privateJwk }
}

export interface HybridCipher {
  wrappedKey: string
  ivHex: string
  ctHex: string
}

export async function hybridEncrypt(message: string, publicJwk: JsonWebKey): Promise<HybridCipher> {
  const keyRaw = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'])
  const keyBytes = await crypto.subtle.exportKey('raw', keyRaw)
  const iv = randomBytes(12).buffer
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keyRaw, utf8.encode(message))
  const pub = await crypto.subtle.importKey('jwk', publicJwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt'])
  const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, keyBytes)
  return { wrappedKey: bufToB64(wrapped), ivHex: bufToHex(iv), ctHex: bufToHex(ct) }
}

export async function hybridDecrypt(
  cipher: HybridCipher,
  privateJwk: JsonWebKey,
): Promise<string> {
  const priv = await crypto.subtle.importKey('jwk', privateJwk, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt'])
  const keyBytes = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, b64ToBuf(cipher.wrappedKey))
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt'])
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: hexToBuf(cipher.ivHex) },
    key,
    hexToBuf(cipher.ctHex),
  )
  return utf8d.decode(plain)
}
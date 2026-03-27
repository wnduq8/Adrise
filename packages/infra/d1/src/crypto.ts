/**
 * AES-GCM 암호화/복호화 — Cloudflare Workers Web Crypto API 기반.
 * Bot Token 같은 민감 데이터를 D1에 암호화 저장할 때 사용.
 */

const ALGORITHM = 'AES-GCM'

/** Derive a CryptoKey from a secret string */
async function deriveKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret.padEnd(32, '0').slice(0, 32)),
    { name: ALGORITHM },
    false,
    ['encrypt', 'decrypt'],
  )
  return keyMaterial
}

/** Encrypt plaintext → { encrypted: base64, iv: base64 } */
export async function encrypt(plaintext: string, secret: string): Promise<{ encrypted: string; iv: string }> {
  const key = await deriveKey(secret)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoder = new TextEncoder()

  const ciphertext = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv },
    key,
    encoder.encode(plaintext),
  )

  return {
    encrypted: btoa(String.fromCharCode(...new Uint8Array(ciphertext))),
    iv: btoa(String.fromCharCode(...iv)),
  }
}

/** Decrypt { encrypted: base64, iv: base64 } → plaintext */
export async function decrypt(encrypted: string, iv: string, secret: string): Promise<string> {
  const key = await deriveKey(secret)
  const ivBytes = Uint8Array.from(atob(iv), (c) => c.charCodeAt(0))
  const ciphertext = Uint8Array.from(atob(encrypted), (c) => c.charCodeAt(0))

  const plaintext = await crypto.subtle.decrypt(
    { name: ALGORITHM, iv: ivBytes },
    key,
    ciphertext,
  )

  return new TextDecoder().decode(plaintext)
}

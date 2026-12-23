// v1: 16-byte random salt | 12-byte nonce | ciphertext including 16-byte authentication tag
const SALT = 16
const NONCE = 12
async function derive(password, salt) {
  if (!password) throw Error('Password required')
  const secret = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt },
    secret,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function seal(bytes, password, header) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT))
  const iv = crypto.getRandomValues(new Uint8Array(NONCE))
  const key = await derive(password, salt)
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: header },
    key,
    bytes,
  )
  return new Uint8Array([...salt, ...iv, ...new Uint8Array(cipher)])
}
export async function unseal(bytes, password, header) {
  const key = await derive(password, bytes.slice(0, SALT))
  const iv = bytes.slice(SALT, SALT + NONCE)
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: header },
    key,
    bytes.slice(SALT + NONCE),
  )
  return new Uint8Array(data)
}

import crypto from 'crypto'

const SCRYPT_KEYLEN = 64

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0 || !/^[0-9a-f]+$/i.test(a) || !/^[0-9a-f]+$/i.test(b)) {
    return false
  }
  const ba = Buffer.from(a, 'hex')
  const bb = Buffer.from(b, 'hex')
  if (ba.length !== bb.length || ba.length === 0) return false
  return crypto.timingSafeEqual(ba, bb)
}

/** Produces `salt:derivedKey` (scrypt, 16-byte random salt, 64-byte key). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const [salt, expected] = stored.split(':')
  if (!salt || !expected) return false
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex')
  return safeEqualHex(derived, expected)
}

/** Constant-time comparison of two strings via SHA-256 digests. */
export function safeEqualStrings(a: string, b: string): boolean {
  return safeEqualHex(
    crypto.createHash('sha256').update(a).digest('hex'),
    crypto.createHash('sha256').update(b).digest('hex'),
  )
}

export function constantTimeScryptEqual(a: string, b: string, salt: string): boolean {
  return safeEqualHex(
    crypto.scryptSync(a, salt, SCRYPT_KEYLEN).toString('hex'),
    crypto.scryptSync(b, salt, SCRYPT_KEYLEN).toString('hex'),
  )
}

export function signSessionPayload(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex')
}

export { safeEqualHex }

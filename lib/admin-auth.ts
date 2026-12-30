import { cookies } from 'next/headers'
import {
  constantTimeScryptEqual,
  normalizePhone,
  safeEqualHex,
  safeEqualStrings,
  signSessionPayload,
  verifyPasswordHash,
} from './admin-crypto'

/**
 * Owner-only authentication. Credentials are verified strictly server-side
 * against Vercel environment variables; nothing secret ships to the browser.
 *
 * Required env vars:
 *   ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD_HASH (preferred) or ADMIN_PASSWORD,
 *   ADMIN_SESSION_SECRET
 * Generate a password hash with: npx tsx scripts/admin-hash.ts "your-password"
 */

export const ADMIN_COOKIE = 'lp_admin_session'
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000

export { normalizePhone, verifyPasswordHash }

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL?.trim() &&
      normalizePhone(process.env.ADMIN_PHONE || '') &&
      (process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD) &&
      process.env.ADMIN_SESSION_SECRET?.trim(),
  )
}

export function verifyCredentials(email: string, phone: string, password: string): boolean {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const expectedPhone = normalizePhone(process.env.ADMIN_PHONE || '')
  if (!expectedEmail || !expectedPhone || !password) return false

  const emailOk = safeEqualStrings(email.trim().toLowerCase(), expectedEmail)
  const phoneOk = safeEqualStrings(normalizePhone(phone), expectedPhone)
  if (!emailOk || !phoneOk) return false

  const hash = process.env.ADMIN_PASSWORD_HASH?.trim()
  if (hash) return verifyPasswordHash(password, hash)

  const plain = process.env.ADMIN_PASSWORD
  if (!plain) return false
  return constantTimeScryptEqual(password, plain, 'lp-admin-fallback')
}

function sign(payload: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not configured')
  return signSessionPayload(payload, secret)
}

export function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: process.env.ADMIN_EMAIL?.trim().toLowerCase(),
      exp: Date.now() + SESSION_TTL_MS,
    }),
  ).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !process.env.ADMIN_SESSION_SECRET) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return false
  if (!safeEqualHex(signature, sign(payload))) return false

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string
      exp?: number
    }
    if (!data.exp || data.exp < Date.now()) return false
    return data.email === process.env.ADMIN_EMAIL?.trim().toLowerCase()
  } catch {
    return false
  }
}

/** Reads and verifies the owner session cookie from a Server Component or Route Handler. */
export async function getAdminSession(): Promise<boolean> {
  const jar = await cookies()
  return verifySessionToken(jar.get(ADMIN_COOKIE)?.value)
}

export async function setAdminSessionCookie(): Promise<void> {
  const jar = await cookies()
  jar.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  })
}

export async function clearAdminSessionCookie(): Promise<void> {
  const jar = await cookies()
  jar.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}

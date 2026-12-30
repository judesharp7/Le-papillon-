import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  isAdminConfigured,
  setAdminSessionCookie,
  verifyCredentials,
} from '@/lib/admin-auth'
import { allowLoginAttempt, resetLoginAttempts } from '@/lib/admin-rate-limit'

const schema = z.object({
  email: z.string().email().max(160),
  phone: z.string().min(7).max(32),
  password: z.string().min(1).max(256),
})

function clientKey(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for') || ''
  return forwarded.split(',')[0].trim() || 'unknown'
}

export async function POST(req: Request) {
  const key = clientKey(req)
  if (!allowLoginAttempt(key)) {
    return NextResponse.json(
      { error: 'Too many attempts. Please wait 15 minutes and try again.' },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter your email, phone number and password.' }, { status: 400 })
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: 'Owner login is not configured yet. Set ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET in Vercel.' },
      { status: 503 },
    )
  }

  const { email, phone, password } = parsed.data
  if (!verifyCredentials(email, phone, password)) {
    return NextResponse.json(
      { error: 'Those details do not match the owner account.' },
      { status: 401 },
    )
  }

  resetLoginAttempts(key)
  await setAdminSessionCookie()
  return NextResponse.json({ authenticated: true }, { status: 200 })
}

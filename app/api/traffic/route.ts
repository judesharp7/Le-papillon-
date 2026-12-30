import { randomUUID } from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const VISITOR_COOKIE = 'lp_visitor'
const globalForTraffic = globalThis as unknown as { lpTrafficPrisma?: PrismaClient }
const prisma = () => {
  if (!globalForTraffic.lpTrafficPrisma) globalForTraffic.lpTrafficPrisma = new PrismaClient()
  return globalForTraffic.lpTrafficPrisma
}

export async function POST(req: Request) {
  let body: { path?: unknown; referrer?: unknown } = {}
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const rawPath = typeof body.path === 'string' ? body.path : ''
  const path = rawPath.slice(0, 160)
  // Exclude private admin pages and API calls from storefront traffic.
  if (!path.startsWith('/') || path.startsWith('/api') || path.startsWith('/admin')) {
    return NextResponse.json({ ok: true, counted: false })
  }

  const jar = await cookies()
  let visitorId = jar.get(VISITOR_COOKIE)?.value
  const isNew = !visitorId
  if (!visitorId) visitorId = randomUUID()

  const referrer = typeof body.referrer === 'string' ? body.referrer.slice(0, 300) : null
  const userAgent = (req.headers.get('user-agent') || '').slice(0, 200)

  if (process.env.DATABASE_URL) {
    try {
      await prisma().pageView.create({
        data: { path, visitorId, referrer, userAgent },
      })
    } catch (error) {
      console.error('[traffic] could not record page view:', error)
    }
  }

  const res = NextResponse.json({ ok: true, counted: true })
  if (isNew) {
    res.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 365 * 24 * 60 * 60,
    })
  }
  return res
}

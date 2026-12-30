import { NextRequest, NextResponse } from 'next/server'

/**
 * Centralised request hardening:
 * - Reject cross-origin state-changing API requests (CSRF defence in depth).
 * - Prevent caching / indexing of the private owner dashboard and its APIs.
 * Cryptographic session verification remains in the route handlers and Server Component.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const res = NextResponse.next()

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    res.headers.set('Cache-Control', 'no-store, max-age=0')
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }

  if (
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) &&
    pathname.startsWith('/api/')
  ) {
    const origin = req.headers.get('origin')
    if (origin && origin !== req.nextUrl.origin) {
      return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 })
    }
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

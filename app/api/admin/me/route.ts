import { NextResponse } from 'next/server'
import { getAdminSession, isAdminConfigured } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    authenticated: await getAdminSession(),
    configured: isAdminConfigured(),
  })
}

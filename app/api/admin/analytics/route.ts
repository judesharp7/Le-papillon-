import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/admin-auth'
import { getAnalytics, type RangeKey } from '@/lib/analytics'

export const dynamic = 'force-dynamic'

const RANGES: RangeKey[] = ['7d', '30d', '90d', 'all']

export async function GET(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'Owner authentication required.' }, { status: 401 })
  }

  const param = new URL(req.url).searchParams.get('range') as RangeKey | null
  const range = param && RANGES.includes(param) ? param : '30d'
  const data = await getAnalytics(range)
  return NextResponse.json(data, {
    headers: { 'Cache-Control': 'no-store' },
  })
}

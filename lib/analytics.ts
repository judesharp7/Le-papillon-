import { PrismaClient } from '@prisma/client'

/** Used when a product has no costPrice recorded yet (fallback margin). */
const DEFAULT_GROSS_MARGIN = 0.42

export type RangeKey = '7d' | '30d' | '90d' | 'all'

export interface AnalyticsPayload {
  demo: boolean
  range: RangeKey
  generatedAt: string
  summary: {
    visitors: number
    pageViews: number
    orders: number
    unitsSold: number
    revenue: number
    cogs: number
    grossProfit: number
    marginPct: number
    avgOrderValue: number
    conversionRate: number
    deltas: { visitors: number; pageViews: number; orders: number; revenue: number; grossProfit: number }
  }
  trafficSeries: Array<{ date: string; views: number; visitors: number }>
  salesSeries: Array<{ date: string; revenue: number; profit: number; orders: number }>
  topPages: Array<{ path: string; views: number }>
  referrers: Array<{ source: string; views: number }>
  topProducts: Array<{ name: string; units: number; revenue: number; profit: number; category: string }>
  categories: Array<{ category: string; units: number; revenue: number; profit: number }>
  recentOrders: Array<{
    ref: string; customer: string; status: string; total: number
    profit: number; date: string; items: number
  }>
  statusBreakdown: Array<{ status: string; count: number }>
}

const DAY_MS = 24 * 60 * 60 * 1000
const RANGE_DAYS: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90, 'all': 365 }

const globalForPrisma = globalThis as unknown as { lpAnalyticsPrisma?: PrismaClient }
function prisma(): PrismaClient {
  if (!globalForPrisma.lpAnalyticsPrisma) {
    globalForPrisma.lpAnalyticsPrisma = new PrismaClient()
  }
  return globalForPrisma.lpAnalyticsPrisma
}

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function pctChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 1000) / 10
}

function referrerSource(referrer: string | null): string {
  if (!referrer) return 'Direct'
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '')
    if (host.includes('google')) return 'Google'
    if (host.includes('instagram')) return 'Instagram'
    if (host.includes('facebook') || host.includes('fb.com')) return 'Facebook'
    if (host.includes('whatsapp') || host.includes('wa.me')) return 'WhatsApp'
    if (host.includes('twitter') || host.includes('x.com')) return 'X / Twitter'
    if (host.includes('tiktok')) return 'TikTok'
    if (host.includes('vercel.app')) return 'Vercel preview'
    return host
  } catch {
    return 'Direct'
  }
}

function emptySeries(days: number, end = new Date()): string[] {
  return Array.from({ length: days }, (_, i) => dayKey(new Date(end.getTime() - (days - 1 - i) * DAY_MS)))
}

function assemble(
  range: RangeKey,
  views: Array<{ path: string; visitorId: string; referrer: string | null; createdAt: Date }>,
  orders: Array<{
    referenceNumber: string; customerName: string; status: string; total: number; createdAt: Date
    items: Array<{ quantity: number; price: number; product: { name: string; category: string; costPrice: number | null } }>
  }>,
  days: number,
  demo: boolean,
): AnalyticsPayload {
  const keys = emptySeries(days)
  const trafficMap = new Map(keys.map((k) => [k, { views: 0, visitors: new Set<string>() }]))
  const salesMap = new Map(keys.map((k) => [k, { revenue: 0, profit: 0, orders: 0 }]))
  const pageCounts = new Map<string, number>()
  const referrerCounts = new Map<string, number>()
  const visitorSet = new Set<string>()

  for (const v of views) {
    const k = dayKey(v.createdAt)
    const bucket = trafficMap.get(k)
    if (bucket) {
      bucket.views += 1
      bucket.visitors.add(v.visitorId)
    }
    visitorSet.add(v.visitorId)
    pageCounts.set(v.path, (pageCounts.get(v.path) || 0) + 1)
    const src = referrerSource(v.referrer)
    referrerCounts.set(src, (referrerCounts.get(src) || 0) + 1)
  }

  const productMap = new Map<string, { units: number; revenue: number; profit: number; category: string }>()
  const categoryMap = new Map<string, { units: number; revenue: number; profit: number }>()
  const statusMap = new Map<string, number>()
  let revenue = 0
  let cogs = 0
  let unitsSold = 0

  for (const o of orders) {
    statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1)
    const k = dayKey(o.createdAt)
    const bucket = salesMap.get(k)
    let orderRevenue = 0
    let orderProfit = 0

    for (const item of o.items) {
      const itemRevenue = item.price * item.quantity
      const unitCost = item.product.costPrice ?? item.price * (1 - DEFAULT_GROSS_MARGIN)
      const itemProfit = itemRevenue - unitCost * item.quantity
      orderRevenue += itemRevenue
      orderProfit += itemProfit
      unitsSold += item.quantity

      const p = productMap.get(item.product.name) || { units: 0, revenue: 0, profit: 0, category: item.product.category }
      p.units += item.quantity
      p.revenue += itemRevenue
      p.profit += itemProfit
      productMap.set(item.product.name, p)

      const c = categoryMap.get(item.product.category) || { units: 0, revenue: 0, profit: 0 }
      c.units += item.quantity
      c.revenue += itemRevenue
      c.profit += itemProfit
      categoryMap.set(item.product.category, c)
    }

    if (bucket) {
      bucket.revenue += orderRevenue
      bucket.profit += orderProfit
      bucket.orders += 1
    }
    revenue += orderRevenue
    cogs += orderRevenue - orderProfit
  }

  const grossProfit = revenue - cogs
  const visitors = visitorSet.size
  const pageViews = views.length

  const trafficSeries = keys.map((date) => {
    const b = trafficMap.get(date)!
    return { date, views: b.views, visitors: b.visitors.size }
  })
  const salesSeries = keys.map((date) => {
    const b = salesMap.get(date)!
    return { date, revenue: Math.round(b.revenue), profit: Math.round(b.profit), orders: b.orders }
  })

  const sortEntries = (m: Map<string, number>) =>
    Array.from(m.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)

  // Growth deltas compare the most recent third of the window with the preceding third.
  const split = Math.max(1, Math.floor(keys.length / 3))
  const recentKeys = new Set(keys.slice(-split))
  const priorKeys = new Set(keys.slice(-split * 2, -split))
  const sumPeriod = (set: Set<string>, fn: (k: string) => number) =>
    keys.filter((k) => set.has(k)).reduce((acc, k) => acc + fn(k), 0)
  const uniqueVisitorsIn = (set: Set<string>) => {
    const ids = new Set<string>()
    for (const v of views) if (set.has(dayKey(v.createdAt))) ids.add(v.visitorId)
    return ids.size
  }
  const ordersIn = (set: Set<string>) =>
    orders.filter((o) => set.has(dayKey(o.createdAt))).length

  return {
    demo,
    range,
    generatedAt: new Date().toISOString(),
    summary: {
      visitors,
      pageViews,
      orders: orders.length,
      unitsSold,
      revenue: Math.round(revenue),
      cogs: Math.round(cogs),
      grossProfit: Math.round(grossProfit),
      marginPct: revenue > 0 ? Math.round((grossProfit / revenue) * 1000) / 10 : 0,
      avgOrderValue: orders.length > 0 ? Math.round(revenue / orders.length) : 0,
      conversionRate: visitors > 0 ? Math.round((orders.length / visitors) * 1000) / 10 : 0,
      deltas: {
        visitors: pctChange(uniqueVisitorsIn(recentKeys), uniqueVisitorsIn(priorKeys)),
        pageViews: pctChange(
          sumPeriod(recentKeys, (k) => trafficMap.get(k)?.views || 0),
          sumPeriod(priorKeys, (k) => trafficMap.get(k)?.views || 0),
        ),
        orders: pctChange(ordersIn(recentKeys), ordersIn(priorKeys)),
        revenue: pctChange(
          sumPeriod(recentKeys, (k) => salesMap.get(k)?.revenue || 0),
          sumPeriod(priorKeys, (k) => salesMap.get(k)?.revenue || 0),
        ),
        grossProfit: pctChange(
          sumPeriod(recentKeys, (k) => salesMap.get(k)?.profit || 0),
          sumPeriod(priorKeys, (k) => salesMap.get(k)?.profit || 0),
        ),
      },
    },
    trafficSeries,
    salesSeries,
    topPages: sortEntries(pageCounts).slice(0, 8).map((e) => ({ path: e.name, views: e.value })),
    referrers: sortEntries(referrerCounts).slice(0, 8).map((e) => ({ source: e.name, views: e.value })),
    topProducts: Array.from(productMap.entries())
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10),
    categories: Array.from(categoryMap.entries())
      .map(([category, v]) => ({ category, ...v }))
      .sort((a, b) => b.revenue - a.revenue),
    recentOrders: [...orders]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 12)
      .map((o) => {
        const profit = o.items.reduce((sum, item) => {
          const unitCost = item.product.costPrice ?? item.price * (1 - DEFAULT_GROSS_MARGIN)
          return sum + (item.price - unitCost) * item.quantity
        }, 0)
        return {
          ref: o.referenceNumber,
          customer: o.customerName,
          status: o.status,
          total: Math.round(o.total),
          profit: Math.round(profit),
          date: o.createdAt.toISOString(),
          items: o.items.reduce((s, i) => s + i.quantity, 0),
        }
      }),
    statusBreakdown: sortEntries(statusMap).map((e) => ({ status: e.name, count: e.value })),
  }
}

/** Deterministic preview dataset shown only when DATABASE_URL is not configured. */
function demoAnalytics(range: RangeKey): AnalyticsPayload {
  const days = RANGE_DAYS[range]
  const keys = emptySeries(days)
  const views: AnalyticsPayload['trafficSeries'] = []
  const sales: AnalyticsPayload['salesSeries'] = []
  const pageCounts = new Map<string, number>([
    ['/', 0], ['/collections', 0], ['/admin', 0], ['/about', 0], ['/checkout', 0],
  ])
  const referrerCounts = new Map<string, number>([
    ['Direct', 0], ['Instagram', 0], ['WhatsApp', 0], ['Google', 0], ['Facebook', 0],
  ])
  const productDefs = [
    { name: 'Lagos Bloom Ankara Midi Dress', price: 48500, category: 'ANKARA' },
    { name: 'Ife Gold Aso-Oke Iro & Buba Set', price: 125000, category: 'ASO_OKE' },
    { name: 'Kano Regent Agbada Three-Piece', price: 165000, category: 'AGBADA' },
    { name: 'Abeokuta Indigo Adire Wrap Dress', price: 54500, category: 'ADIRE' },
    { name: 'Eko Ankara Patchwork Blazer', price: 78000, category: 'MODERN_AFRO' },
    { name: 'Abuja Modern Senator Set', price: 92000, category: 'SENATOR' },
    { name: 'Butterfly Silk Maxi Dress', price: 68000, category: 'SUMMER' },
    { name: 'Enugu Lion Isi-Agu Shirt', price: 42000, category: 'ISI_AGU' },
  ]
  const productUnits = new Map<string, number>()
  const statusDefs: Array<[string, number]> = [
    ['DELIVERED', 0.58], ['SHIPPED', 0.2], ['PROCESSING', 0.12], ['CONFIRMED', 0.07], ['PENDING', 0.03],
  ]
  const statusCounts = new Map(statusDefs.map(([s]) => [s, 0]))
  const orders: AnalyticsPayload['recentOrders'] = []

  keys.forEach((date, i) => {
    const wave = 1 + 0.28 * Math.sin(i / 2.2) + 0.14 * Math.cos(i / 3.7)
    const weekend = [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay()) ? 1.18 : 1
    const dailyViews = Math.round((days <= 7 ? 420 : 360) * wave * weekend)
    const dailyVisitors = Math.round(dailyViews * 0.68)
    const dailyOrders = Math.max(1, Math.round(dailyViews * 0.024 * (0.8 + ((i * 7) % 5) / 10)))
    views.push({ date, views: dailyViews, visitors: dailyVisitors })
    sales.push({
      date,
      revenue: dailyOrders * 74000,
      profit: Math.round(dailyOrders * 74000 * 0.42),
      orders: dailyOrders,
    })
    pageCounts.set('/', (pageCounts.get('/') || 0) + Math.round(dailyViews * 0.52))
    pageCounts.set('/collections', (pageCounts.get('/collections') || 0) + Math.round(dailyViews * 0.34))
    pageCounts.set('/admin', (pageCounts.get('/admin') || 0) + Math.round(dailyViews * 0.03))
    pageCounts.set('/about', (pageCounts.get('/about') || 0) + Math.round(dailyViews * 0.07))
    pageCounts.set('/checkout', (pageCounts.get('/checkout') || 0) + dailyOrders)
    referrerCounts.set('Direct', (referrerCounts.get('Direct') || 0) + Math.round(dailyVisitors * 0.36))
    referrerCounts.set('Instagram', (referrerCounts.get('Instagram') || 0) + Math.round(dailyVisitors * 0.28))
    referrerCounts.set('WhatsApp', (referrerCounts.get('WhatsApp') || 0) + Math.round(dailyVisitors * 0.19))
    referrerCounts.set('Google', (referrerCounts.get('Google') || 0) + Math.round(dailyVisitors * 0.12))
    referrerCounts.set('Facebook', (referrerCounts.get('Facebook') || 0) + Math.round(dailyVisitors * 0.05))

    for (let o = 0; o < dailyOrders; o++) {
      const idx = (i * 3 + o * 5) % productDefs.length
      const prod = productDefs[idx]
      productUnits.set(prod.name, (productUnits.get(prod.name) || 0) + 1)
      const pick = (i * 13 + o * 17) % 100
      let cumulative = 0
      let status = 'PENDING'
      for (const [s, share] of statusDefs) {
        cumulative += share * 100
        if (pick < cumulative) { status = s; break }
      }
      statusCounts.set(status, (statusCounts.get(status) || 0) + 1)
      if (i >= days - 6) {
        orders.push({
          ref: `LP-${String(1000 + i * 31 + o).slice(0, 4)}-${String(4100 + o * 97).slice(0, 4)}`,
          customer: ['Adaeze Okafor', 'Tunde Adeyemi', 'Zainab Bello', 'Chidi Nwosu', 'Folake Adebayo'][(i + o) % 5],
          status,
          total: prod.price,
          profit: Math.round(prod.price * 0.42),
          date: new Date(new Date(date + 'T12:00:00Z').getTime() - o * 36e5).toISOString(),
          items: 1 + ((i + o) % 2),
        })
      }
    }
  })

  const totalOrders = sales.reduce((s, d) => s + d.orders, 0)
  const revenue = sales.reduce((s, d) => s + d.revenue, 0)
  const grossProfit = sales.reduce((s, d) => s + d.profit, 0)
  const pageViews = views.reduce((s, d) => s + d.views, 0)
  const visitors = Math.round(views.reduce((s, d) => s + d.visitors, 0) * 0.84)

  const productRows = productDefs.map((p) => {
    const units = productUnits.get(p.name) || 0
    const rev = units * p.price
    return { name: p.name, units, revenue: rev, profit: Math.round(rev * 0.42), category: p.category }
  }).sort((a, b) => b.revenue - a.revenue)

  const categoryRows = Array.from(productRows.reduce((m, p) => {
    const c = m.get(p.category) || { category: p.category, units: 0, revenue: 0, profit: 0 }
    c.units += p.units
    c.revenue += p.revenue
    c.profit += p.profit
    m.set(p.category, c)
    return m
  }, new Map<string, { category: string; units: number; revenue: number; profit: number }>()).values())
    .sort((a, b) => b.revenue - a.revenue)

  return {
    demo: true,
    range,
    generatedAt: new Date().toISOString(),
    summary: {
      visitors,
      pageViews,
      orders: totalOrders,
      unitsSold: productRows.reduce((s, p) => s + p.units, 0),
      revenue,
      cogs: revenue - grossProfit,
      grossProfit,
      marginPct: 42,
      avgOrderValue: totalOrders ? Math.round(revenue / totalOrders) : 0,
      conversionRate: visitors ? Math.round((totalOrders / visitors) * 1000) / 10 : 0,
      deltas: { visitors: 18.4, pageViews: 22.1, orders: 14.6, revenue: 19.8, grossProfit: 21.3 },
    },
    trafficSeries: views,
    salesSeries: sales,
    topPages: Array.from(pageCounts.entries()).map(([path, v]) => ({ path, views: v })).sort((a, b) => b.views - a.views),
    referrers: Array.from(referrerCounts.entries()).map(([source, v]) => ({ source, views: v })).sort((a, b) => b.views - a.views),
    topProducts: productRows,
    categories: categoryRows,
    recentOrders: orders.slice(-12).reverse(),
    statusBreakdown: Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count })),
  }
}

/** Returns live aggregation when DATABASE_URL is configured, otherwise deterministic preview data. */
export async function getAnalytics(range: RangeKey = '30d'): Promise<AnalyticsPayload> {
  if (!process.env.DATABASE_URL) return demoAnalytics(range)

  const days = RANGE_DAYS[range]
  const since = range === 'all' ? new Date(0) : new Date(Date.now() - days * DAY_MS)
  const db = prisma()

  try {
    const [views, orders] = await Promise.all([
      db.pageView.findMany({
        where: { createdAt: { gte: since } },
        select: { path: true, visitorId: true, referrer: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 50000,
      }),
      db.order.findMany({
        where: { createdAt: { gte: since }, status: { notIn: ['CANCELLED', 'REFUNDED'] } },
        select: {
          referenceNumber: true, customerName: true, status: true, total: true, createdAt: true,
          items: {
            select: {
              quantity: true, price: true,
              product: { select: { name: true, category: true, costPrice: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10000,
      }),
    ])
    return assemble(range, views, orders, Math.min(days, 365), false)
  } catch (error) {
    console.error('[admin analytics] falling back to preview data:', error)
    return demoAnalytics(range)
  }
}

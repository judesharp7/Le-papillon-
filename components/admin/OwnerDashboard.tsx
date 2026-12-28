'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatPrice } from '@/lib/catalog'
import type { AnalyticsPayload, RangeKey } from '@/lib/analytics'
import { ButterflyMark } from '@/components/layout/ButterflyMark'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { CountUp } from '@/components/motion/CountUp'
import { RevealItem, RevealSection } from '@/components/motion/RevealSection'
import { MICRO_TRANSITION } from '@/lib/motion'
import { motion } from 'framer-motion'
import LegacyAdminDashboard from './AdminDashboard'

const RANGES: Array<{ id: RangeKey; label: string }> = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: 'all', label: 'All time' },
]

function compactNaira(value: number): string {
  if (value >= 1_000_000) return `₦${(value / 1_000_000).toFixed(1)}m`
  if (value >= 1_000) return `₦${Math.round(value / 1_000)}k`
  return `₦${Math.round(value)}`
}

function Delta({ value }: { value: number }) {
  const positive = value >= 0
  return (
    <span style={{
      fontSize: '0.74rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: 20,
      color: positive ? '#6ee7b7' : '#ff8fa8',
      background: positive ? 'rgba(110,231,183,0.12)' : 'rgba(255,107,157,0.12)',
    }}>
      {positive ? '↑' : '↓'} {Math.abs(value)}%
    </span>
  )
}

function SparkChart({
  series,
  primary,
  secondary,
  format,
}: {
  series: Array<{ date: string; a: number; b?: number }>
  primary: string
  secondary?: string
  format: (n: number) => string
}) {
  const w = 720
  const h = 220
  const pad = { top: 18, right: 14, bottom: 28, left: 48 }
  const innerW = w - pad.left - pad.right
  const innerH = h - pad.top - pad.bottom
  const maxVal = Math.max(1, ...series.flatMap((d) => [d.a, d.b || 0])) * 1.12

  const x = (i: number) => pad.left + (series.length <= 1 ? innerW / 2 : (i / (series.length - 1)) * innerW)
  const y = (v: number) => pad.top + innerH - (v / maxVal) * innerH
  const toPath = (key: 'a' | 'b') =>
    series.map((d, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(d[key] || 0).toFixed(1)}`).join(' ')
  const areaPath = series.length
    ? `${toPath('a')} L ${x(series.length - 1).toFixed(1)} ${(pad.top + innerH).toFixed(1)} L ${x(0).toFixed(1)} ${(pad.top + innerH).toFixed(1)} Z`
    : ''

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Analytics trend">
      <defs>
        <linearGradient id="lp-chart-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={primary} stopOpacity="0.35" />
          <stop offset="1" stopColor={primary} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <g key={t}>
          <line x1={pad.left} x2={w - pad.right} y1={pad.top + innerH * t} y2={pad.top + innerH * t}
            stroke="rgba(108,99,255,0.16)" strokeWidth="1" />
          <text x={pad.left - 8} y={pad.top + innerH * t + 4} textAnchor="end" fill="#6b7db3" fontSize="10">
            {format(maxVal * (1 - t))}
          </text>
        </g>
      ))}
      {areaPath && <path d={areaPath} fill="url(#lp-chart-fill)" />}
      {series.length > 0 && <path d={toPath('a')} fill="none" stroke={primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
      {secondary && series.length > 0 && (
        <path d={toPath('b')} fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {series.length > 0 && (
        <>
          <text x={pad.left} y={h - 6} fill="#6b7db3" fontSize="10">{series[0].date.slice(5)}</text>
          <text x={w - pad.right} y={h - 6} textAnchor="end" fill="#6b7db3" fontSize="10">{series[series.length - 1].date.slice(5)}</text>
        </>
      )}
    </svg>
  )
}

function BarList({
  title,
  items,
  format,
  accent = '#6c63ff',
}: {
  title: string
  items: Array<{ label: string; value: number }>
  format: (n: number) => string
  accent?: string
}) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
      <h3 className="lp-heading" style={{ fontSize: '1.2rem', margin: '0 0 1.1rem', color: 'var(--text)' }}>{title}</h3>
      <div style={{ display: 'grid', gap: '0.8rem' }}>
        {items.length === 0 && <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>No data yet</span>}
        {items.map((item) => (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.3rem', gap: '0.5rem' }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
              <span style={{ color: 'var(--text)', fontWeight: 700, whiteSpace: 'nowrap' }}>{format(item.value)}</span>
            </div>
            <div style={{ height: 6, borderRadius: 6, background: 'rgba(108,99,255,0.12)', overflow: 'hidden' }}>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: item.value / max }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                style={{ height: '100%', transformOrigin: 'left', borderRadius: 6, background: `linear-gradient(90deg, ${accent}, #48c6ef)` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function OwnerDashboard({ email }: { email?: string }) {
  const router = useRouter()
  const [tab, setTab] = useState<'overview' | 'traffic' | 'products' | 'curation'>('overview')
  const [range, setRange] = useState<RangeKey>('30d')
  const [data, setData] = useState<AnalyticsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (r: RangeKey) => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/analytics?range=${r}`, { cache: 'no-store' })
      if (res.status === 401) {
        router.refresh()
        return
      }
      if (!res.ok) throw new Error('Could not load analytics')
      setData(await res.json())
    } catch {
      setError('Could not load analytics. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { void load(range) }, [range, load])

  const signOut = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.refresh()
  }

  const s = data?.summary

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '5rem' }}>
      <header className="lp-glass" style={{
        padding: '1rem 1.5rem', position: 'sticky', top: 0, zIndex: 500,
        borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ButterflyMark size={34} />
            <span className="lp-heading" style={{ fontSize: '1.2rem', color: 'var(--text)' }}>Le Papillon · Owner Analytics</span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {email && <span style={{ fontSize: '0.76rem', color: 'var(--text-subtle)' }}>Signed in as {email}</span>}
            <ThemeToggle />
            <button onClick={signOut} className="lp-chip lp-micro" style={{ cursor: 'pointer' }}>Sign out</button>
          </div>
        </div>
      </header>

      <RevealSection style={{ maxWidth: 1280, margin: '0 auto', padding: '2.2rem 1.5rem' }}>
        <RevealItem style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#48c6ef' }}>
              Private Owner View
            </div>
            <h1 className="lp-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)', margin: '0.4rem 0 0', color: 'var(--text)' }}>
              Website Developments
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {RANGES.map((r) => (
              <button key={r.id} className="lp-chip lp-micro" data-active={range === r.id} onClick={() => setRange(r.id)}>
                {r.label}
              </button>
            ))}
            <button onClick={() => load(range)} className="lp-chip lp-micro" title="Refresh analytics">↻</button>
          </div>
        </RevealItem>
        <hr className="lp-hairline" style={{ marginBottom: '1.5rem' }} />

        {data?.demo && (
          <div style={{
            background: 'rgba(72,198,239,0.1)', border: '1px solid rgba(72,198,239,0.35)',
            borderRadius: 14, padding: '0.85rem 1.1rem', marginBottom: '1.5rem',
            color: '#a5e6ff', fontSize: '0.84rem', lineHeight: 1.6,
          }}>
            <strong>Preview data.</strong> Traffic and orders are illustrative until you set{' '}
            <code>DATABASE_URL</code> and run <code>npm run db:push &amp;&amp; npm run db:seed</code> on Vercel.
            Page-view tracking and cost-price-based gross profit are already wired up and will switch to live data automatically.
          </div>
        )}

        {error && <div style={{ color: '#ff8fa8', marginBottom: '1rem' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.8rem' }}>
          {([
            ['overview', '📊 Overview'], ['traffic', '👥 Traffic'],
            ['products', '🛍️ Products & Profit'], ['curation', '🎬 Collection Curation'],
          ] as const).map(([id, label]) => (
            <button key={id} className="lp-chip lp-micro" data-active={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'curation' ? (
          <LegacyAdminDashboard />
        ) : loading && !data ? (
          <div className="lp-glass" style={{ borderRadius: 24, padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-subtle)' }}>
            Loading analytics…
          </div>
        ) : data && s ? (
          <>
            {/* KPI GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                { label: 'Unique Visitors', value: s.visitors, delta: s.deltas.visitors, fmt: (n: number) => Math.round(n).toLocaleString() },
                { label: 'Page Views', value: s.pageViews, delta: s.deltas.pageViews, fmt: (n: number) => Math.round(n).toLocaleString() },
                { label: 'Orders Placed', value: s.orders, delta: s.deltas.orders, fmt: (n: number) => Math.round(n).toLocaleString() },
                { label: 'Products Bought', value: s.unitsSold, fmt: (n: number) => Math.round(n).toLocaleString() },
                { label: 'Gross Revenue', value: s.revenue, delta: s.deltas.revenue, fmt: formatPrice, accent: true },
                { label: 'Cost of Goods (COGS)', value: s.cogs, fmt: formatPrice },
                { label: 'Gross Profit', value: s.grossProfit, delta: s.deltas.grossProfit, fmt: formatPrice, accent: true },
                { label: 'Gross Margin', value: s.marginPct, fmt: (n: number) => `${n.toFixed(1)}%` },
                { label: 'Avg Order Value', value: s.avgOrderValue, fmt: formatPrice },
                { label: 'Conversion Rate', value: s.conversionRate, fmt: (n: number) => `${n.toFixed(1)}%` },
              ].map((kpi) => (
                <div key={kpi.label} className="lp-glass" style={{ borderRadius: 20, padding: '1.25rem 1.3rem' }}>
                  <div style={{ fontSize: '0.74rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-subtle)', marginBottom: '0.45rem' }}>
                    {kpi.label}
                  </div>
                  <div className="lp-heading" style={{ fontSize: '1.75rem', color: kpi.accent ? '#48c6ef' : 'var(--text)', fontWeight: 700 }}>
                    <CountUp to={kpi.value} formatter={kpi.fmt} />
                  </div>
                  {kpi.delta !== undefined && <div style={{ marginTop: '0.45rem' }}><Delta value={kpi.delta} /></div>}
                </div>
              ))}
            </div>

            {(tab === 'overview' || tab === 'traffic') && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <h3 className="lp-heading" style={{ fontSize: '1.2rem', margin: 0 }}>Website Traffic</h3>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                      <span style={{ color: '#6c63ff' }}>━ Page views</span> &nbsp; <span style={{ color: '#48c6ef' }}>┄ Visitors</span>
                    </div>
                  </div>
                  <SparkChart
                    series={data.trafficSeries.map((d) => ({ date: d.date, a: d.views, b: d.visitors }))}
                    primary="#6c63ff"
                    secondary="#48c6ef"
                    format={(n) => n >= 1000 ? `${(n / 1000).toFixed(0)}k` : `${Math.round(n)}`}
                  />
                </div>
                <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <h3 className="lp-heading" style={{ fontSize: '1.2rem', margin: 0 }}>Revenue & Gross Profit</h3>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                      <span style={{ color: '#48c6ef' }}>━ Revenue</span> &nbsp; <span style={{ color: '#6ee7b7' }}>┄ Profit</span>
                    </div>
                  </div>
                  <SparkChart
                    series={data.salesSeries.map((d) => ({ date: d.date, a: d.revenue, b: d.profit }))}
                    primary="#48c6ef"
                    secondary="#6ee7b7"
                    format={compactNaira}
                  />
                </div>
              </div>
            )}

            {tab === 'traffic' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <BarList title="Top Pages" items={data.topPages.map((p) => ({ label: p.path, value: p.views }))} format={(n) => n.toLocaleString()} />
                <BarList title="Traffic Sources" items={data.referrers.map((r) => ({ label: r.source, value: r.views }))} format={(n) => n.toLocaleString()} accent="#48c6ef" />
                <BarList title="Order Statuses" items={data.statusBreakdown.map((x) => ({ label: x.status, value: x.count }))} format={(n) => `${n} orders`} accent="#ff6b9d" />
              </div>
            )}

            {(tab === 'overview' || tab === 'products') && (
              <>
                <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem', marginBottom: '1rem', overflowX: 'auto' }}>
                  <h3 className="lp-heading" style={{ fontSize: '1.2rem', margin: '0 0 1rem' }}>Best-Selling Products · Units, Revenue & Gross Profit</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', minWidth: 680 }}>
                    <thead>
                      <tr style={{ color: '#48c6ef', textAlign: 'left' }}>
                        <th style={{ padding: '0.6rem' }}>Product</th>
                        <th style={{ padding: '0.6rem' }}>Category</th>
                        <th style={{ padding: '0.6rem' }}>Units Sold</th>
                        <th style={{ padding: '0.6rem' }}>Revenue</th>
                        <th style={{ padding: '0.6rem' }}>Gross Profit</th>
                        <th style={{ padding: '0.6rem' }}>Margin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topProducts.map((p) => (
                        <tr key={p.name} style={{ borderTop: '1px solid rgba(108,99,255,0.12)' }}>
                          <td style={{ padding: '0.6rem', color: 'var(--text)' }}>{p.name}</td>
                          <td style={{ padding: '0.6rem', color: 'var(--text-subtle)' }}>{p.category}</td>
                          <td style={{ padding: '0.6rem', color: 'var(--text)' }}>{p.units}</td>
                          <td style={{ padding: '0.6rem', color: 'var(--text)' }}>{formatPrice(p.revenue)}</td>
                          <td style={{ padding: '0.6rem', color: '#6ee7b7', fontWeight: 700 }}>{formatPrice(p.profit)}</td>
                          <td style={{ padding: '0.6rem', color: 'var(--text-subtle)' }}>{p.revenue ? `${Math.round((p.profit / p.revenue) * 100)}%` : '—'}</td>
                        </tr>
                      ))}
                      {data.topProducts.length === 0 && <tr><td colSpan={6} style={{ padding: '1rem', color: 'var(--text-subtle)' }}>No sales recorded yet</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                  <BarList title="Revenue by Category" items={data.categories.map((c) => ({ label: c.category, value: c.revenue }))} format={formatPrice} />
                  <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem', overflowX: 'auto' }}>
                    <h3 className="lp-heading" style={{ fontSize: '1.2rem', margin: '0 0 1rem' }}>Recent Orders</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', minWidth: 480 }}>
                      <thead>
                        <tr style={{ color: '#48c6ef', textAlign: 'left' }}>
                          <th style={{ padding: '0.5rem' }}>Ref</th>
                          <th style={{ padding: '0.5rem' }}>Customer</th>
                          <th style={{ padding: '0.5rem' }}>Status</th>
                          <th style={{ padding: '0.5rem' }}>Total</th>
                          <th style={{ padding: '0.5rem' }}>Profit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentOrders.map((o) => (
                          <tr key={o.ref} style={{ borderTop: '1px solid rgba(108,99,255,0.1)' }}>
                            <td style={{ padding: '0.5rem', fontFamily: 'monospace', color: '#48c6ef' }}>{o.ref}</td>
                            <td style={{ padding: '0.5rem', color: 'var(--text)' }}>{o.customer}</td>
                            <td style={{ padding: '0.5rem', color: 'var(--text-subtle)' }}>{o.status}</td>
                            <td style={{ padding: '0.5rem', color: 'var(--text)' }}>{formatPrice(o.total)}</td>
                            <td style={{ padding: '0.5rem', color: '#6ee7b7' }}>{formatPrice(o.profit)}</td>
                          </tr>
                        ))}
                        {data.recentOrders.length === 0 && <tr><td colSpan={5} style={{ padding: '1rem', color: 'var(--text-subtle)' }}>No orders yet</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </>
        ) : null}

        <p style={{ textAlign: 'center', fontSize: '0.74rem', color: 'var(--text-subtle)', marginTop: '2.5rem' }}>
          Generated {data ? new Date(data.generatedAt).toLocaleString() : '—'} · Private owner analytics
        </p>
      </RevealSection>
    </div>
  )
}

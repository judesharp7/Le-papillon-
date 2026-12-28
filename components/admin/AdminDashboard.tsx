'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CATEGORIES, OCCASIONS, PRODUCTS, formatPrice } from '@/lib/catalog'
import { useAdminState } from '@/lib/admin-state'
import { CountUp } from '@/components/motion/CountUp'
import { RevealItem, RevealSection } from '@/components/motion/RevealSection'
import { ButterflyMark } from '@/components/layout/ButterflyMark'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { MagneticButton } from '@/components/motion/MagneticButton'

export default function AdminDashboard() {
  const {
    scenes,
    setScenes,
    customCategories,
    setCustomCategories,
    customOccasions,
    setCustomOccasions,
    productOverrides,
    setProductOverrides,
  } = useAdminState()
  const [tab, setTab] = useState<'products' | 'collections'>('products')
  const [newCategory, setNewCategory] = useState('')
  const [newOccasion, setNewOccasion] = useState('')

  const heritageCount = CATEGORIES.filter((c) => c.group === 'heritage').length

  const addCategory = () => {
    const name = newCategory.trim().toUpperCase().replace(/\s+/g, '_')
    if (!name || customCategories.includes(name)) return
    setCustomCategories([...customCategories, name])
    setNewCategory('')
  }

  const addOccasion = () => {
    const name = newOccasion.trim().toLowerCase()
    if (!name || customOccasions.includes(name)) return
    setCustomOccasions([...customOccasions, name])
    setNewOccasion('')
  }

  const updateProduct = (id: number, field: 'category' | 'occasion', value: string) => {
    setProductOverrides({
      ...productOverrides,
      [id]: { ...productOverrides[id], [field]: value },
    })
  }

  const moveScene = (index: number, delta: number) => {
    const next = [...scenes]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setScenes(next)
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '5rem' }}>
      <header className="lp-glass" style={{ padding: '1rem 1.5rem', position: 'sticky', top: 0, zIndex: 500, borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: 'var(--text)' }}>
            <ButterflyMark size={34} />
            <span className="lp-heading" style={{ fontSize: '1.25rem' }}>Le Papillon · Atelier Admin</span>
          </Link>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Link href="/collections" className="lp-chip lp-micro" style={{ textDecoration: 'none' }}>Storefront</Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <RevealSection style={{ maxWidth: 1240, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <RevealItem style={{ marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#48c6ef' }}>Dashboard</div>
          <h1 className="lp-heading" style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', margin: '0.4rem 0' }}>
            Curate the Atelier
          </h1>
          <hr className="lp-hairline" />
        </RevealItem>

        {/* Animated stat counters */}
        <RevealItem style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { label: 'Catalogue Styles', value: PRODUCTS.length },
            { label: 'Heritage Categories', value: heritageCount + customCategories.length },
            { label: 'Occasions', value: OCCASIONS.length + customOccasions.length },
            { label: 'Bespoke Pieces', value: PRODUCTS.filter((p) => p.customTailoring).length },
          ].map((s) => (
            <div key={s.label} className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
              <CountUp to={s.value} className="lp-heading" />
              <div style={{ fontSize: '0.78rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-subtle)', marginTop: '0.35rem' }}>
                {s.label}
              </div>
            </div>
          ))}
        </RevealItem>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.5rem' }}>
          {(['products', 'collections'] as const).map((t) => (
            <button key={t} className="lp-chip lp-micro" data-active={tab === t} onClick={() => setTab(t)}>
              {t === 'products' ? '📦 Products' : '🎬 Collections'}
            </button>
          ))}
        </div>

        {tab === 'products' ? (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Category & Occasion management */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
                <h2 className="lp-heading" style={{ fontSize: '1.3rem', margin: '0 0 1rem' }}>Categories</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <span key={c.id} className="lp-chip" style={{ cursor: 'default' }}>{c.icon} {c.label}</span>
                  ))}
                  {customCategories.map((c) => (
                    <button key={c} className="lp-chip lp-micro" onClick={() => setCustomCategories(customCategories.filter((x) => x !== c))} title="Remove custom category">
                      {c} ✕
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category"
                    className="lp-glass lp-micro" style={{ flex: 1, padding: '0.55rem 0.85rem', borderRadius: 12, color: 'var(--text)', outline: 'none' }} />
                  <MagneticButton onClick={addCategory} primary>Add</MagneticButton>
                </div>
              </div>

              <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem' }}>
                <h2 className="lp-heading" style={{ fontSize: '1.3rem', margin: '0 0 1rem' }}>Occasions</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
                  {OCCASIONS.map((o) => (
                    <span key={o.id} className="lp-chip" style={{ cursor: 'default' }}>{o.label}</span>
                  ))}
                  {customOccasions.map((o) => (
                    <button key={o} className="lp-chip lp-micro" onClick={() => setCustomOccasions(customOccasions.filter((x) => x !== o))} title="Remove custom occasion">
                      {o} ✕
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input value={newOccasion} onChange={(e) => setNewOccasion(e.target.value)} placeholder="New occasion"
                    className="lp-glass lp-micro" style={{ flex: 1, padding: '0.55rem 0.85rem', borderRadius: 12, color: 'var(--text)', outline: 'none' }} />
                  <MagneticButton onClick={addOccasion} primary>Add</MagneticButton>
                </div>
              </div>
            </div>

            {/* Product category/occasion assignment */}
            <div className="lp-glass" style={{ borderRadius: 20, padding: '1.4rem', overflowX: 'auto' }}>
              <h2 className="lp-heading" style={{ fontSize: '1.3rem', margin: '0 0 1rem' }}>Product Assignment</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', minWidth: 720 }}>
                <thead>
                  <tr style={{ color: '#48c6ef', textAlign: 'left' }}>
                    <th style={{ padding: '0.6rem' }}>Style</th>
                    <th style={{ padding: '0.6rem' }}>Price</th>
                    <th style={{ padding: '0.6rem' }}>Category</th>
                    <th style={{ padding: '0.6rem' }}>Occasion</th>
                  </tr>
                </thead>
                <tbody>
                  {PRODUCTS.map((p) => {
                    const override = productOverrides[p.id]
                    return (
                      <tr key={p.id} style={{ borderTop: '1px solid rgba(108,99,255,0.12)' }}>
                        <td style={{ padding: '0.55rem 0.6rem', color: 'var(--text)' }}>{p.name}</td>
                        <td style={{ padding: '0.55rem 0.6rem', color: 'var(--text-muted)' }}>{formatPrice(p.price)}</td>
                        <td style={{ padding: '0.55rem 0.6rem' }}>
                          <select value={override?.category || p.category} onChange={(e) => updateProduct(p.id, 'category', e.target.value)}
                            className="lp-glass lp-micro" style={{ padding: '0.35rem 0.5rem', borderRadius: 8, color: 'var(--text)', fontSize: '0.8rem' }}>
                            {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                              <option key={c.id} value={c.id}>{c.label}</option>
                            ))}
                            {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </td>
                        <td style={{ padding: '0.55rem 0.6rem' }}>
                          <select value={override?.occasion || p.occasion || ''} onChange={(e) => updateProduct(p.id, 'occasion', e.target.value)}
                            className="lp-glass lp-micro" style={{ padding: '0.35rem 0.5rem', borderRadius: 8, color: 'var(--text)', fontSize: '0.8rem' }}>
                            <option value="">—</option>
                            {OCCASIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                            {customOccasions.map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="lp-glass" style={{ borderRadius: 20, padding: '1.5rem' }}>
            <h2 className="lp-heading" style={{ fontSize: '1.3rem', margin: '0 0 0.4rem' }}>Sticky Scene Order</h2>
            <p style={{ color: 'var(--text-subtle)', fontSize: '0.86rem', marginTop: 0 }}>
              Order the seasons shown in the pinned Collections scene on the storefront.
            </p>
            <div style={{ display: 'grid', gap: '0.8rem', marginTop: '1.2rem' }}>
              {scenes.map((s, i) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: 16, padding: '0.8rem 1rem', background: 'rgba(108,99,255,0.08)', border: '1px solid rgba(108,99,255,0.2)' }}>
                  <span style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.4rem', color: s.accent }}>0{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 700 }}>{s.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{s.subtitle}</div>
                  </div>
                  <button className="lp-chip lp-micro" onClick={() => moveScene(i, -1)} disabled={i === 0} aria-label={`Move ${s.label} up`}>↑</button>
                  <button className="lp-chip lp-micro" onClick={() => moveScene(i, 1)} disabled={i === scenes.length - 1} aria-label={`Move ${s.label} down`}>↓</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </RevealSection>
    </div>
  )
}

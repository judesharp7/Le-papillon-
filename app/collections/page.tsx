'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CATEGORIES, type CatalogProduct, type SizeSystem } from '@/lib/catalog'
import { ProductGridSection } from '@/components/catalog/ProductGridSection'
import { ProductModal } from '@/components/catalog/ProductModal'
import { SizeChartModal } from '@/components/catalog/SizeChartModal'
import { ButterflyMark } from '@/components/layout/ButterflyMark'
import { ThemeToggle } from '@/components/layout/ThemeToggle'

const CART_EVENT = 'lp-cart-change'

export default function CollectionsPage() {
  const [viewProduct, setViewProduct] = useState<CatalogProduct | null>(null)
  const [sizeChartSystem, setSizeChartSystem] = useState<SizeSystem | null>(null)

  const addToCart = (p: CatalogProduct & { selectedSize?: string; selectedColor?: string; qty?: number }) => {
    try {
      const raw = window.localStorage.getItem('lp-cart')
      const cart = raw ? JSON.parse(raw) : []
      cart.push({ ...p, qty: p.qty || 1 })
      window.localStorage.setItem('lp-cart', JSON.stringify(cart))
      window.dispatchEvent(new CustomEvent(CART_EVENT))
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem' }}>
      <header className="lp-glass" style={{ padding: '1rem 1.5rem', borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderTop: 'none' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: 'var(--text)' }}>
            <ButterflyMark size={34} />
            <span className="lp-heading" style={{ fontSize: '1.25rem' }}>Le Papillon</span>
          </Link>
          <nav style={{ marginLeft: 'auto', display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/" className="lp-chip lp-micro" style={{ textDecoration: 'none' }}>Home</Link>
            <Link href="/admin" className="lp-chip lp-micro" style={{ textDecoration: 'none' }}>Admin</Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <div style={{ maxWidth: 1240, margin: '2rem auto 0', padding: '0 1.5rem', color: 'var(--text-subtle)', fontSize: '0.8rem', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        {CATEGORIES.filter((c) => c.group === 'heritage').length} Nigerian Heritage Categories · 20 Curated Styles
      </div>
      <ProductGridSection
        standalone
        onAddToCart={addToCart}
        onView={setViewProduct}
      />
      {viewProduct && (
        <ProductModal
          product={viewProduct}
          onClose={() => setViewProduct(null)}
          onAddToCart={addToCart}
          onSizeChart={(system) => { setViewProduct(null); setSizeChartSystem(system) }}
        />
      )}
      <SizeChartModal
        open={sizeChartSystem !== null}
        initialSystem={sizeChartSystem || 'UK'}
        onClose={() => setSizeChartSystem(null)}
      />
    </div>
  )
}

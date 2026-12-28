'use client'

import { useMemo, useState } from 'react'
import { CATEGORIES, CULTURES, FABRICS, OCCASIONS, PRODUCTS, type CatalogProduct, type SizeSystem } from '@/lib/catalog'
import { useAdminState } from '@/lib/admin-state'
import { RevealItem, RevealSection } from '@/components/motion/RevealSection'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { FilterChips } from './FilterChips'
import { ProductCard } from './ProductCard'
import { SizeChartModal } from './SizeChartModal'
import { MadeToMeasureModal } from './MadeToMeasureModal'

interface ProductGridSectionProps {
  searchTerm?: string
  onAddToCart: (p: CatalogProduct) => void
  onView: (p: CatalogProduct) => void
  customCategories?: string[]
  customOccasions?: string[]
  /** When true (e.g. /collections page) render the full editorial header. */
  standalone?: boolean
}

export function ProductGridSection({
  searchTerm = '',
  onAddToCart,
  onView,
  customCategories = [],
  customOccasions = [],
  standalone = false,
}: ProductGridSectionProps) {
  const [category, setCategory] = useState('all')
  const [occasion, setOccasion] = useState('all')
  const [culture, setCulture] = useState('all')
  const [fabric, setFabric] = useState('all')
  const [sizeChartSystem, setSizeChartSystem] = useState<SizeSystem | null>(null)
  const [bespokeProduct, setBespokeProduct] = useState<CatalogProduct | null>(null)
  const [bespokeOpen, setBespokeOpen] = useState(false)
  const { productOverrides } = useAdminState()
  const products = useMemo(
    () => PRODUCTS.map((p) => {
      const o = productOverrides[p.id]
      return o ? ({ ...p, ...o } as CatalogProduct) : p
    }),
    [productOverrides],
  )

  const categoryOptions = useMemo(() => {
    const base = CATEGORIES.map((c) => ({ id: c.id, label: c.label, icon: c.icon }))
    const extras = customCategories.map((name) => ({ id: `custom:${name}`, label: name }))
    return [...base, ...extras]
  }, [customCategories])

  const occasionOptions = useMemo(
    () => [
      { id: 'all', label: 'All Occasions' },
      ...OCCASIONS.map((o) => ({ id: o.id, label: o.label })),
      ...customOccasions.map((o) => ({ id: `custom:${o}`, label: o })),
    ],
    [customOccasions],
  )

  const cultureOptions = useMemo(
    () => [{ id: 'all', label: 'All Origins' }, ...CULTURES.map((c) => ({ id: c, label: c }))],
    [],
  )

  const fabricOptions = useMemo(
    () => [{ id: 'all', label: 'All Fabrics' }, ...FABRICS.map((f) => ({ id: f, label: f }))],
    [],
  )

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return products.filter((p) => {
      const matchCategory =
        category === 'all' ||
        p.category === category ||
        (category.startsWith('custom:') && false)
      const matchOccasion = occasion === 'all' || p.occasion === occasion
      const matchCulture = culture === 'all' || p.culturalOrigin === culture
      const matchFabric = fabric === 'all' || p.fabricNote?.toLowerCase().includes(fabric.toLowerCase())
      const matchSearch =
        !q ||
        [p.name, p.desc, p.culturalOrigin, p.fabricNote, p.badge, p.category]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q))
      return matchCategory && matchOccasion && matchCulture && matchFabric && matchSearch
    })
  }, [products, category, occasion, culture, fabric, searchTerm])

  const openBespoke = (p?: CatalogProduct) => {
    setBespokeProduct(p || null)
    setBespokeOpen(true)
  }

  return (
    <RevealSection id="collections" style={{ padding: standalone ? '3rem 0 5rem' : '2rem 0 4rem' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 1.5rem' }}>
        <RevealItem style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#48c6ef', marginBottom: '0.5rem' }}>
              The Le Papillon Atelier
            </div>
            <h2 className="lp-heading lp-gradient-text" style={{ fontSize: 'clamp(2.2rem, 5vw, 4.2rem)', margin: 0 }}>
              {standalone ? 'All Collections' : 'Unfold the Collection'}
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>{filtered.length} styles</span>
            <MagneticButton onClick={() => openBespoke()} primary>
              ✦ Made to Measure
            </MagneticButton>
          </div>
        </RevealItem>
      </div>

      <hr className="lp-hairline" />

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.5rem 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem 1.5rem', marginBottom: '1.5rem' }}>
          <FilterChips title="Category · Seasonal & Nigerian Heritage" options={categoryOptions} active={category} onChange={setCategory} />
          <FilterChips title="Occasion" options={occasionOptions} active={occasion} onChange={setOccasion} />
          <FilterChips title="Cultural Origin" options={cultureOptions} active={culture} onChange={setCulture} />
          <FilterChips title="Fabric" options={fabricOptions} active={fabric} onChange={setFabric} />
        </div>
      </div>

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0.5rem 1.5rem' }}>
        {filtered.length === 0 ? (
          <div className="lp-glass" style={{ borderRadius: 24, padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-subtle)' }}>
            <div style={{ fontSize: '2.4rem', marginBottom: '0.6rem' }}>🦋</div>
            <p>No styles match these filters. Try clearing an occasion or fabric.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))', gap: '1.35rem' }}>
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={onAddToCart}
                onView={onView}
                onMadeToMeasure={openBespoke}
                onSizeChart={(system) => setSizeChartSystem(system)}
              />
            ))}
          </div>
        )}
      </div>

      <SizeChartModal
        open={sizeChartSystem !== null}
        initialSystem={sizeChartSystem || 'UK'}
        onClose={() => setSizeChartSystem(null)}
      />
      <MadeToMeasureModal
        open={bespokeOpen}
        productName={bespokeProduct?.name}
        onClose={() => setBespokeOpen(false)}
      />
    </RevealSection>
  )
}

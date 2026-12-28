'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { formatPrice, type CatalogProduct } from '@/lib/catalog'
import { DEPTH_LAYERS, MICRO_TRANSITION } from '@/lib/motion'
import { TiltCard } from '@/components/motion/TiltCard'
import { RevealItem } from '@/components/motion/RevealSection'

interface ProductCardProps {
  product: CatalogProduct
  onAddToCart: (p: CatalogProduct) => void
  onView: (p: CatalogProduct) => void
  onMadeToMeasure: (p: CatalogProduct) => void
  onSizeChart: (system: 'UK' | 'US' | 'Nigerian') => void
}

export function ProductCard({
  product,
  onAddToCart,
  onView,
  onMadeToMeasure,
  onSizeChart,
}: ProductCardProps) {
  const reduced = useReducedMotion()
  const imgRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: imgRef,
    offset: ['start end', 'end start'],
  })
  const travel = 22 * DEPTH_LAYERS.near
  const imageY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [travel, -travel])

  const discount = Math.round((1 - product.price / product.oldPrice) * 100)

  return (
    <RevealItem>
      <TiltCard
        className="lp-glass"
        style={{ borderRadius: 20, overflow: 'hidden', cursor: 'pointer' }}
      >
        <div ref={imgRef} style={{ position: 'relative', paddingBottom: '112%', overflow: 'hidden' }}>
          <motion.img
            src={product.image}
            alt={product.name}
            loading="lazy"
            style={{
              position: 'absolute', top: '-10%', left: 0, width: '100%', height: '120%',
              objectFit: 'cover', y: imageY, willChange: 'transform',
            }}
          />
          <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ background: 'linear-gradient(90deg,#ff3366,#ff6b9d)', color: '#fff', borderRadius: 20, padding: '0.2rem 0.7rem', fontSize: '0.72rem', fontWeight: 700 }}>
              -{discount}%
            </span>
            {product.tags?.includes('new') && (
              <span style={{ background: 'rgba(72,198,239,0.92)', color: '#fff', borderRadius: 20, padding: '0.2rem 0.7rem', fontSize: '0.72rem', fontWeight: 700 }}>NEW</span>
            )}
          </div>
          <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(10,10,26,0.7)', borderRadius: 20, padding: '0.25rem 0.7rem', fontSize: '0.75rem', color: '#ffd700' }}>
            ★ {product.rating}
          </span>
          <motion.button
            onClick={() => onView(product)}
            initial={false}
            whileHover={reduced ? undefined : { y: -2 }}
            transition={MICRO_TRANSITION}
            className="lp-micro"
            style={{
              position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(12,14,26,0.86)', color: '#fff', border: '1px solid rgba(108,99,255,0.5)',
              borderRadius: 20, padding: '0.4rem 1.1rem', fontSize: '0.8rem', cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            Quick View
          </motion.button>
        </div>

        <div style={{ padding: '1rem 1.05rem 1.15rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#48c6ef' }}>
              {product.culturalOrigin || product.badge}
            </span>
            <button
              onClick={() => onSizeChart(product.sizeSystem || 'UK')}
              className="lp-micro"
              style={{ background: 'none', border: 'none', color: 'var(--text-subtle)', fontSize: '0.72rem', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
            >
              {product.sizeSystem || 'UK'} chart
            </button>
          </div>
          <div style={{ fontSize: '0.98rem', color: 'var(--text)', marginBottom: '0.45rem', lineHeight: 1.35, fontWeight: 600 }}>
            {product.name}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', lineHeight: 1.5, marginBottom: '0.75rem', minHeight: '2.3em' }}>
            {product.fabricNote || product.desc}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)' }}>{formatPrice(product.price)}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textDecoration: 'line-through' }}>{formatPrice(product.oldPrice)}</span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', marginLeft: 'auto' }}>{product.orders.toLocaleString()} sold</span>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.85rem' }}>
            {product.colors.map((c) => (
              <span key={c} style={{ width: 13, height: 13, borderRadius: '50%', background: c, border: '1px solid rgba(255,255,255,0.25)' }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => onAddToCart(product)}
              className="lp-micro"
              style={{
                flex: 1, background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', color: '#fff',
                border: 'none', borderRadius: 24, padding: '0.6rem', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
              }}
            >
              Add to Cart
            </button>
            {product.customTailoring && (
              <button
                onClick={() => onMadeToMeasure(product)}
                className="lp-micro"
                title="Made to Measure"
                style={{
                  background: 'rgba(108,99,255,0.16)', color: '#a89fff', border: '1px solid rgba(108,99,255,0.35)',
                  borderRadius: 24, padding: '0.6rem 0.8rem', fontSize: '0.78rem', cursor: 'pointer', whiteSpace: 'nowrap',
                }}
              >
                Made to Measure
              </button>
            )}
          </div>
        </div>
      </TiltCard>
    </RevealItem>
  )
}

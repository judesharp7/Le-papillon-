'use client'

import { useEffect, useState } from 'react'
import { formatPrice, type CatalogProduct, type SizeSystem } from '@/lib/catalog'

interface ProductModalProps {
  product: CatalogProduct
  onClose: () => void
  onAddToCart: (p: CatalogProduct & { selectedSize: string; selectedColor: string; qty: number }) => void
  onSizeChart: (system: SizeSystem) => void
}

export function ProductModal({ product, onClose, onAddToCart, onSizeChart }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0])
  const [selectedColor, setSelectedColor] = useState(product.colors[0])
  const [qty, setQty] = useState(1)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: '1rem',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="lp-glass" style={{ borderRadius: 24, maxWidth: 780, width: '100%', maxHeight: '90vh', overflow: 'auto', color: 'var(--text)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <div style={{ borderRadius: '24px 0 0 24px', overflow: 'hidden', minHeight: 380 }}>
            <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ padding: '2rem' }}>
            <button onClick={onClose} aria-label="Close product details" style={{ float: 'right', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', fontSize: '1.1rem', cursor: 'pointer' }}>✕</button>
            <div style={{ fontSize: '0.85rem', color: '#48c6ef', marginBottom: '0.4rem' }}>{product.culturalOrigin || product.badge}</div>
            <h2 className="lp-heading" style={{ color: 'var(--text)', margin: '0 0 0.5rem', fontSize: '1.6rem' }}>{product.name}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <span style={{ color: '#ffd700' }}>{'★'.repeat(Math.floor(product.rating))}☆</span>
              <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>{product.reviews} reviews</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '1.2rem' }}>{product.desc}</p>
            {product.fabricNote && <p style={{ color: 'var(--text-subtle)', fontSize: '0.82rem', marginBottom: '0.4rem' }}><strong>Fabric:</strong> {product.fabricNote}</p>}
            {product.careNote && <p style={{ color: 'var(--text-subtle)', fontSize: '0.82rem', marginBottom: '0.4rem' }}><strong>Care:</strong> {product.careNote}</p>}
            {product.occasion && <p style={{ color: 'var(--text-subtle)', fontSize: '0.82rem', marginBottom: '1.2rem' }}><strong>Occasion:</strong> {product.occasion}</p>}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.3rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text)' }}>{formatPrice(product.price)}</span>
              <span style={{ color: 'var(--text-subtle)', textDecoration: 'line-through' }}>{formatPrice(product.oldPrice)}</span>
              <button onClick={() => onSizeChart(product.sizeSystem || 'UK')} className="lp-micro" style={{ background: 'none', border: 'none', color: '#48c6ef', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.82rem' }}>
                {product.sizeSystem || 'UK'} size chart
              </button>
            </div>
            <div style={{ marginBottom: '1.2rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Size</div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {product.sizes.map((size) => (
                  <button key={size} onClick={() => setSelectedSize(size)} className="lp-micro" style={{
                    padding: '0.4rem 0.9rem', border: `1px solid ${selectedSize === size ? '#6c63ff' : 'rgba(108,99,255,0.3)'}`,
                    borderRadius: 10, background: selectedSize === size ? 'linear-gradient(90deg,#6c63ff,#48c6ef)' : 'transparent',
                    color: '#fff', cursor: 'pointer', fontSize: '0.85rem',
                  }}>{size}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: '1.4rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Colour</div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {product.colors.map((c) => (
                  <div key={c} onClick={() => setSelectedColor(c)} style={{
                    width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
                    border: selectedColor === c ? '3px solid #fff' : '2px solid transparent',
                    outline: selectedColor === c ? '2px solid #6c63ff' : 'none', outlineOffset: 2,
                  }} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 24, overflow: 'hidden' }}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} style={{ background: 'transparent', border: 'none', color: '#fff', padding: '0.5rem 1rem', cursor: 'pointer' }}>−</button>
                <span style={{ color: '#fff', padding: '0 0.5rem', minWidth: 24, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} style={{ background: 'transparent', border: 'none', color: '#fff', padding: '0.5rem 1rem', cursor: 'pointer' }}>+</button>
              </div>
            </div>
            <button onClick={() => { onAddToCart({ ...product, selectedSize, selectedColor, qty }); onClose() }} className="lp-micro" style={{
              width: '100%', background: 'linear-gradient(90deg,#6c63ff,#48c6ef)',
              color: '#fff', border: 'none', borderRadius: 28, padding: '1rem',
              fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
            }}>Add to Cart — {formatPrice(product.price * qty)}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

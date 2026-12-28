'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SIZE_CHARTS, type SizeSystem } from '@/lib/catalog'
import { EASE_OUT_EXPO, MICRO_TRANSITION } from '@/lib/motion'

const SYSTEMS: SizeSystem[] = ['UK', 'US', 'Nigerian']

/** Size chart modal covering UK, US and Nigerian sizing systems. */
export function SizeChartModal({
  open,
  initialSystem = 'UK',
  onClose,
}: {
  open: boolean
  initialSystem?: SizeSystem
  onClose: () => void
}) {
  const [system, setSystem] = useState<SizeSystem>(initialSystem)
  const rows = SIZE_CHARTS[system]

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={MICRO_TRANSITION}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          style={{
            position: 'fixed', inset: 0, zIndex: 1300, display: 'flex',
            alignItems: 'center', justifyContent: 'center', background: 'rgba(8,9,18,0.75)',
            backdropFilter: 'blur(10px)', padding: '1rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="lp-glass"
            style={{ borderRadius: 24, maxWidth: 560, width: '100%', padding: '1.8rem', color: 'var(--text)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="lp-heading" style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text)' }}>Size Guide</h3>
              <button onClick={onClose} aria-label="Close size guide" className="lp-micro"
                style={{ background: 'rgba(108,99,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: 'var(--text)', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
              {SYSTEMS.map((s) => (
                <button key={s} className="lp-chip lp-micro" data-active={system === s} onClick={() => setSystem(s)}>
                  {s}
                </button>
              ))}
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ color: '#48c6ef', borderBottom: '1px solid rgba(108,99,255,0.3)' }}>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Size</th>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Bust / Chest</th>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Waist</th>
                    <th style={{ padding: '0.6rem 0.4rem' }}>Hip</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.size} style={{ borderBottom: '1px solid rgba(108,99,255,0.1)', color: 'var(--text-muted)' }}>
                      <td style={{ padding: '0.55rem 0.4rem', color: 'var(--text)', fontWeight: 700 }}>{r.size}</td>
                      <td style={{ padding: '0.55rem 0.4rem' }}>{r.bust}</td>
                      <td style={{ padding: '0.55rem 0.4rem' }}>{r.waist}</td>
                      <td style={{ padding: '0.55rem 0.4rem' }}>{r.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', marginBottom: 0 }}>
              Measurements in inches. For bespoke fits, use Made to Measure — our atelier tailors to your exact measurements.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

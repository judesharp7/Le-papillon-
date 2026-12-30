'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FABRICS, generateRef } from '@/lib/catalog'
import { EASE_OUT_EXPO, MICRO_TRANSITION } from '@/lib/motion'
import { MagneticButton } from '@/components/motion/MagneticButton'

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '')
const COLOURS = ['#6c63ff', '#48c6ef', '#ff6b9d', '#1a1a2e', '#d4af37', '#8b4513', '#0d5c63', '#f5e6d3']

const MEASUREMENT_FIELDS = [
  { key: 'bust', label: 'Bust / Chest (in)' },
  { key: 'waist', label: 'Waist (in)' },
  { key: 'hip', label: 'Hip (in)' },
  { key: 'shoulder', label: 'Shoulder (in)' },
  { key: 'length', label: 'Garment Length (in)' },
] as const

export function MadeToMeasureModal({
  open,
  onClose,
  productName,
}: {
  open: boolean
  onClose: () => void
  productName?: string
}) {
  const [step, setStep] = useState(1)
  const [measurements, setMeasurements] = useState<Record<string, string>>({})
  const [fabric, setFabric] = useState(FABRICS[0])
  const [colour, setColour] = useState(COLOURS[0])
  const [notes, setNotes] = useState('')
  const reference = useMemo(() => generateRef(), [open])

  const summary = [
    `Hi Le Papillon Atelier 🦋`,
    `Made to Measure Request`,
    `Reference: ${reference}`,
    productName ? `Inspired by: ${productName}` : '',
    `Fabric: ${fabric}`,
    `Colour: ${colour}`,
    `Measurements (inches): ${MEASUREMENT_FIELDS.map((f) => `${f.label.split(' ')[0]} ${measurements[f.key] || 'TBD'}`).join(', ')}`,
    notes ? `Notes: ${notes}` : '',
    `Please share the next steps and timeline.`,
  ]
    .filter(Boolean)
    .join('\n')

  const whatsappHref = WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(summary)}`
    : ''

  const reset = () => {
    setStep(1)
    setMeasurements({})
    setNotes('')
    onClose()
  }

  const validMeasurements = MEASUREMENT_FIELDS.every((f) => measurements[f.key]?.trim())

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={MICRO_TRANSITION}
          onClick={(e) => e.target === e.currentTarget && reset()}
          style={{
            position: 'fixed', inset: 0, zIndex: 1400, display: 'flex',
            alignItems: 'center', justifyContent: 'center', background: 'rgba(8,9,18,0.8)',
            backdropFilter: 'blur(12px)', padding: '1rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="lp-glass"
            style={{
              borderRadius: 28, maxWidth: 620, width: '100%', maxHeight: '90vh',
              overflow: 'auto', padding: '2rem', color: 'var(--text)',
              boxShadow: '0 30px 90px rgba(108,99,255,0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: '#48c6ef' }}>
                  Bespoke Atelier · {reference}
                </div>
                <h2 className="lp-heading" style={{ margin: '0.3rem 0 0', fontSize: '1.9rem', color: 'var(--text)' }}>
                  Made to Measure
                </h2>
              </div>
              <button onClick={reset} aria-label="Close bespoke flow" className="lp-micro"
                style={{ background: 'rgba(108,99,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: 'var(--text)', cursor: 'pointer' }}>✕</button>
            </div>

            {/* 3-step progress indicator */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.6rem' }}>
              {['Measurements', 'Fabric & Colour', 'Review'].map((label, i) => (
                <div key={label} style={{ flex: 1 }}>
                  <motion.div
                    animate={{ opacity: step >= i + 1 ? 1 : 0.25 }}
                    transition={MICRO_TRANSITION}
                    style={{
                      height: 3, borderRadius: 3,
                      background: 'linear-gradient(90deg,#6c63ff,#48c6ef)',
                    }}
                  />
                  <div style={{ fontSize: '0.7rem', color: step >= i + 1 ? 'var(--text-muted)' : 'var(--text-subtle)', marginTop: '0.35rem' }}>
                    0{i + 1} · {label}
                  </div>
                </div>
              ))}
            </div>

            <hr className="lp-hairline" style={{ marginBottom: '1.5rem' }} />

            <AnimatePresence mode="wait" initial={false}>
              {step === 1 && (
                <motion.div
                  key="measure"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                >
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 0 }}>
                    Share your measurements in inches. Our atelier will confirm the fit before cutting your fabric.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.9rem' }}>
                    {MEASUREMENT_FIELDS.map((f) => (
                      <label key={f.key} style={{ display: 'block' }}>
                        <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-subtle)', marginBottom: '0.35rem' }}>{f.label}</span>
                        <input
                          type="number"
                          min="10"
                          max="80"
                          placeholder="—"
                          value={measurements[f.key] || ''}
                          onChange={(e) => setMeasurements((m) => ({ ...m, [f.key]: e.target.value }))}
                          className="lp-glass lp-micro"
                          style={{
                            width: '100%', padding: '0.6rem 0.8rem', borderRadius: 12,
                            color: 'var(--text)', fontSize: '0.95rem', outline: 'none',
                          }}
                        />
                      </label>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.6rem' }}>
                    <MagneticButton onClick={() => validMeasurements && setStep(2)} disabled={!validMeasurements}>
                      Fabric & Colour →
                    </MagneticButton>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="fabric"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                >
                  <div style={{ fontSize: '0.78rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-subtle)', marginBottom: '0.65rem' }}>
                    Fabric
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.4rem' }}>
                    {FABRICS.map((f) => (
                      <button key={f} className="lp-chip lp-micro" data-active={fabric === f} onClick={() => setFabric(f)}>{f}</button>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.78rem', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--text-subtle)', marginBottom: '0.65rem' }}>
                    Colour
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.4rem' }}>
                    {COLOURS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setColour(c)}
                        aria-label={`Select colour ${c}`}
                        className="lp-micro"
                        style={{
                          width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer',
                          border: colour === c ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                          outline: colour === c ? '2px solid #6c63ff' : 'none', outlineOffset: 2,
                        }}
                      />
                    ))}
                  </div>
                  <label style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-subtle)', marginBottom: '0.35rem' }}>Styling notes (optional)</span>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Sleeve style, neckline, embroidery, delivery date…"
                      className="lp-glass lp-micro"
                      style={{ width: '100%', padding: '0.75rem', borderRadius: 12, color: 'var(--text)', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
                    />
                  </label>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between', marginTop: '1.4rem' }}>
                    <button onClick={() => setStep(1)} className="lp-chip lp-micro">← Back</button>
                    <MagneticButton onClick={() => setStep(3)}>Review Request →</MagneticButton>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                >
                  <div className="lp-glass" style={{ borderRadius: 18, padding: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)', whiteSpace: 'pre-line', lineHeight: 1.8 }}>
                    {summary}
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'space-between', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                    <button onClick={() => setStep(2)} className="lp-chip lp-micro">← Back</button>
                    {whatsappHref && <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={reset}
                      style={{
                        background: '#25D366', color: '#fff', borderRadius: 32, padding: '0.95rem 1.8rem',
                        fontWeight: 700, textDecoration: 'none', fontSize: '0.95rem',
                        boxShadow: '0 8px 28px rgba(37,211,102,0.3)',
                      }}
                    >
                      Send to WhatsApp · {reference} →
                    </a>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

'use client'

import dynamic from 'next/dynamic'
import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { ParallaxLayer } from '@/components/motion/ParallaxLayer'
import { TextReveal } from '@/components/motion/TextReveal'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { ButterflyLoader } from '@/components/layout/ButterflyLoader'

// All 3D scenes stay client-only and lazy-loaded.
const FloatingProducts = dynamic(() => import('@/components/3d/FloatingProducts'), {
  ssr: false,
  loading: () => null,
})
const ButterflyHero3D = dynamic(() => import('@/components/3d/ButterflyHero3D'), {
  ssr: false,
  loading: () => <ButterflyLoader compact />,
})

export function HeroSection({ onShop }: { onShop: () => void }) {
  const reduced = useReducedMotion()

  return (
    <section
      id="hero"
      style={{
        position: 'relative', minHeight: '94vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 35%, #23243a 0%, #181a20 72%)',
      }}
    >
      {/* DEPTH 1 — FAR (0.2x): 3D floating orbs + ambient gradient halos */}
      <ParallaxLayer depth="far" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.9 }}>
          <FloatingProducts />
        </div>
        <div
          aria-hidden
          style={{
            position: 'absolute', top: '12%', left: '12%', width: 380, height: 380,
            borderRadius: '50%', background: 'radial-gradient(circle, rgba(108,99,255,0.22), transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
        <div
          aria-hidden
          style={{
            position: 'absolute', bottom: '10%', right: '10%', width: 420, height: 420,
            borderRadius: '50%', background: 'radial-gradient(circle, rgba(72,198,239,0.18), transparent 70%)',
            filter: 'blur(40px)',
          }}
        />
      </ParallaxLayer>

      {/* DEPTH 2 — MID (0.5x): 3D butterfly / SVG fallback */}
      <ParallaxLayer
        depth="mid"
        style={{ position: 'absolute', top: '6%', right: '6%', pointerEvents: 'none', opacity: 0.9 }}
      >
        <ButterflyHero3D size={260} />
      </ParallaxLayer>

      {/* DEPTH 3 — NEAR (0.9x): foreground product imagery */}
      <ParallaxLayer depth="near" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <motion.img
          src="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=420&q=80"
          alt=""
          aria-hidden
          loading="lazy"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 40 }}
          animate={{ opacity: 0.55, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: EASE_OUT_EXPO }}
          style={{
            position: 'absolute', left: '4%', bottom: '12%', width: 'clamp(110px, 15vw, 200px)',
            borderRadius: 20, objectFit: 'cover', boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            border: '1px solid rgba(108,99,255,0.35)',
          }}
        />
        <motion.img
          src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=420&q=80"
          alt=""
          aria-hidden
          loading="lazy"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -40 }}
          animate={{ opacity: 0.5, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: EASE_OUT_EXPO }}
          style={{
            position: 'absolute', right: '5%', bottom: '18%', width: 'clamp(100px, 13vw, 175px)',
            borderRadius: 20, objectFit: 'cover', boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            border: '1px solid rgba(72,198,239,0.35)',
          }}
        />
      </ParallaxLayer>

      {/* Foreground copy */}
      <div style={{ position: 'relative', zIndex: 3, textAlign: 'center', padding: '2rem', maxWidth: 900 }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="lp-glass"
          style={{
            display: 'inline-block', borderRadius: 24, padding: '0.4rem 1.3rem', marginBottom: '1.8rem',
            fontSize: '0.78rem', color: '#a89fff', letterSpacing: '0.2em', textTransform: 'uppercase',
          }}
        >
          ✦ New Season · Heritage Atelier 2026 ✦
        </motion.div>

        <TextReveal text="Unfold Your" as="h1" className="lp-display" />
        <TextReveal text="True Style" as="h1" className="lp-display lp-gradient-text" stagger={0.1} />

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: EASE_OUT_EXPO }}
          style={{ fontSize: 'clamp(1rem, 1.8vw, 1.2rem)', color: 'var(--text-muted)', maxWidth: 560, margin: '1.6rem auto 2.4rem' }}
        >
          Premium clothing inspired by the butterfly&apos;s elegance — from contemporary silhouettes to
          handcrafted Nigerian Ankara, Aso-oke and Adire.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7, ease: EASE_OUT_EXPO }}
          style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <MagneticButton onClick={onShop}>🦋 Shop Collection</MagneticButton>
          <a href="#collections" className="lp-micro" style={{
            border: '1px solid rgba(72,198,239,0.5)', borderRadius: 32, padding: '1rem 2.4rem',
            color: '#48c6ef', textDecoration: 'none', fontSize: '1.05rem', fontWeight: 700,
          }}>
            View Lookbook
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          style={{ display: 'flex', gap: '2.5rem', justifyContent: 'center', marginTop: '3.5rem', flexWrap: 'wrap' }}
        >
          {[['10K+', 'Happy Clients'], ['200+', 'Styles'], ['4.9★', 'Avg Rating']].map(([v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div className="lp-heading" style={{ fontSize: '1.8rem', color: 'var(--text)', fontWeight: 700 }}>{v}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-subtle)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>{l}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll hint */}
      <div style={{ position: 'absolute', bottom: '2rem', left: '50%', animation: 'bounce 2s infinite' }}>
        <div style={{ width: 24, height: 40, border: '2px solid rgba(108,99,255,0.5)', borderRadius: 12, display: 'flex', justifyContent: 'center', paddingTop: 6 }}>
          <div style={{ width: 4, height: 8, background: '#6c63ff', borderRadius: 2, animation: 'scrollDot 2s infinite' }} />
        </div>
      </div>
    </section>
  )
}

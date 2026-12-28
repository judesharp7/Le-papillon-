'use client'

import { ButterflyMark } from './ButterflyMark'

/**
 * Elegant butterfly loading schema: brand gradient orbs, wing-draw butterfly,
 * shimmer wordmark and a hairline progress shimmer. Replaces the old emoji loader.
 */
export function ButterflyLoader({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bp-loader"
      style={{
        position: compact ? 'relative' : 'fixed',
        inset: compact ? undefined : 0,
        zIndex: compact ? undefined : 1500,
        minHeight: compact ? 280 : '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? '1rem' : '1.6rem',
        background: 'radial-gradient(ellipse at 50% 45%, #23243a 0%, #181a20 72%)',
        overflow: 'hidden',
      }}
    >
      {/* Ambient brand orbs */}
      <span className="bp-loader-orb bp-loader-orb-a" aria-hidden />
      <span className="bp-loader-orb bp-loader-orb-b" aria-hidden />
      <span className="bp-loader-orb bp-loader-orb-c" aria-hidden />

      <div className="bp-loader-mark" style={{ position: 'relative' }}>
        <ButterflyMark size={compact ? 76 : 112} />
      </div>

      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div
          className="bp-loader-title"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: compact ? '1.35rem' : 'clamp(1.6rem, 3vw, 2.4rem)',
            letterSpacing: '-0.03em',
            color: '#f4f2ff',
            marginBottom: '0.35rem',
          }}
        >
          Le Papillon
        </div>
        <div
          className="bp-loader-sub"
          style={{
            fontSize: '0.72rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: '#a89fff',
          }}
        >
          Unfolding your style
        </div>
      </div>

      <div
        aria-hidden
        className="bp-loader-line"
        style={{
          width: compact ? 120 : 180,
          height: 1,
          background: 'linear-gradient(90deg, transparent, #6c63ff, #48c6ef, transparent)',
          position: 'relative',
          overflow: 'hidden',
        }}
      />
      <span className="bp-sr-only">Loading Le Papillon</span>
    </div>
  )
}

'use client'

import { useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { DEFAULT_SCENES, useAdminState, type CollectionOrder } from '@/lib/admin-state'
import { EASE_OUT_EXPO } from '@/lib/motion'
import { MagneticButton } from '@/components/motion/MagneticButton'

function ScenePanel({
  scene,
  index,
  count,
  progress,
  reduced,
  onExplore,
}: {
  scene: CollectionOrder
  index: number
  count: number
  progress: ReturnType<typeof useScroll>['scrollYProgress']
  reduced: boolean
  onExplore: () => void
}) {
  const start = index / count
  const end = (index + 1) / count
  const opacity = useTransform(
    progress,
    [Math.max(0, start - 0.05), start + 0.05, end - 0.05, Math.min(1, end + 0.05)],
    [0, 1, 1, 0],
  )
  const scale = useTransform(progress, [start, end], [1.14, 1])
  const imageY = useTransform(progress, [start, end], [24, -24])

  return (
    <motion.div
      style={{
        position: 'absolute', inset: 0,
        opacity: reduced ? (index === 0 ? 1 : 0) : opacity,
        pointerEvents: 'none',
      }}
    >
      <motion.img
        src={scene.image}
        alt={scene.label}
        loading="lazy"
        style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', scale: reduced ? 1 : scale, y: reduced ? 0 : imageY,
          willChange: 'transform',
        }}
      />
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(90deg, rgba(24,26,32,0.92) 0%, rgba(35,36,58,0.65) 55%, rgba(24,26,32,0.35) 100%)',
        }}
      />
      <div
        style={{
          position: 'relative', zIndex: 2, height: '100%', maxWidth: 1240, margin: '0 auto',
          padding: '0 clamp(1.5rem, 6vw, 5rem)', display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'flex-start',
        }}
      >
        <div style={{ fontSize: '0.75rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: scene.accent, marginBottom: '1rem' }}>
          0{index + 1} / 0{count} · Curated Season
        </div>
        <h2 className="lp-display" style={{ fontSize: 'clamp(3rem, 8vw, 9rem)', color: '#fff', marginBottom: '1rem' }}>
          {scene.label}
        </h2>
        <p style={{ fontSize: 'clamp(1rem, 1.8vw, 1.25rem)', color: '#dce3ff', maxWidth: 520, lineHeight: 1.7, marginBottom: '2rem' }}>
          {scene.subtitle}
        </p>
        <div style={{ pointerEvents: 'auto' }}>
          <MagneticButton onClick={onExplore}>Explore {scene.season} →</MagneticButton>
        </div>
      </div>
    </motion.div>
  )
}

/** Pinned cinematic scene: seasons crossfade and scale in sequence with a progress indicator. */
export function CollectionsScene({ onExplore }: { onExplore: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scenes: savedScenes } = useAdminState()
  const scenes = savedScenes.length ? savedScenes : DEFAULT_SCENES
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const barScale = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const [active, setActive] = useState(0)

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(scenes.length - 1, Math.floor(v * scenes.length)))
  })

  if (reduced) {
    return (
      <section id="seasons" style={{ padding: '4rem 1.5rem' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gap: '2rem' }}>
          {scenes.map((scene, i) => (
            <div key={scene.id} className="lp-glass" style={{ borderRadius: 24, overflow: 'hidden', padding: '2rem' }}>
              <div style={{ fontSize: '0.75rem', letterSpacing: '0.2em', color: scene.accent }}>0{i + 1} · {scene.season}</div>
              <h2 className="lp-heading" style={{ fontSize: '2.6rem', margin: '0.5rem 0' }}>{scene.label}</h2>
              <p style={{ color: 'var(--text-muted)' }}>{scene.subtitle}</p>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="seasons" ref={ref} style={{ height: `${scenes.length * 110}vh`, position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        {scenes.map((scene, i) => (
          <ScenePanel
            key={scene.id}
            scene={scene}
            index={i}
            count={scenes.length}
            progress={scrollYProgress}
            reduced={false}
            onExplore={onExplore}
          />
        ))}

        {/* Progress indicator */}
        <div
          style={{
            position: 'absolute', bottom: '2.5rem', left: '50%', transform: 'translateX(-50%)',
            zIndex: 4, display: 'flex', alignItems: 'center', gap: '1rem', width: 'min(420px, 80vw)',
          }}
        >
          <div style={{ flex: 1, height: 2, background: 'rgba(255,255,255,0.2)', borderRadius: 2, overflow: 'hidden' }}>
            <motion.div
              style={{
                height: '100%', width: '100%', transformOrigin: 'left',
                scaleX: barScale, background: 'linear-gradient(90deg,#6c63ff,#48c6ef)',
              }}
            />
          </div>
          {scenes.map((s, i) => (
            <motion.span
              key={s.id}
              animate={{ opacity: active === i ? 1 : 0.4, scale: active === i ? 1.2 : 1 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              style={{ width: 8, height: 8, borderRadius: '50%', background: s.accent }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

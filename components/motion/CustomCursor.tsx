'use client'

import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { CURSOR_SPRING } from '@/lib/motion'

/** Blend-mode dot with a trailing spring ring that grows over interactive elements. */
export function CustomCursor() {
  const reduced = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [active, setActive] = useState(false)
  const [visible, setVisible] = useState(false)

  const dotX = useMotionValue(-100)
  const dotY = useMotionValue(-100)
  const ringX = useSpring(useMotionValue(-100), CURSOR_SPRING)
  const ringY = useSpring(useMotionValue(-100), CURSOR_SPRING)

  useEffect(() => {
    if (reduced) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    setEnabled(true)

    const onMove = (e: PointerEvent) => {
      dotX.set(e.clientX)
      dotY.set(e.clientY)
      ringX.set(e.clientX)
      ringY.set(e.clientY)
      setVisible(true)
      const target = e.target as HTMLElement | null
      setActive(Boolean(target?.closest('a, button, input, [data-cursor="interactive"]')))
    }
    const onLeave = () => setVisible(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [reduced, dotX, dotY, ringX, ringY])

  if (!enabled) return null

  return (
    <>
      <motion.div
        aria-hidden
        style={{
          position: 'fixed', top: 0, left: 0, zIndex: 3000, pointerEvents: 'none',
          x: dotX, y: dotY, translateX: '-50%', translateY: '-50%',
          width: 6, height: 6, borderRadius: '50%', background: '#48c6ef',
          mixBlendMode: 'difference', opacity: visible ? 1 : 0,
        }}
      />
      <motion.div
        aria-hidden
        animate={{ scale: active ? 1.8 : 1, opacity: visible ? (active ? 0.9 : 0.5) : 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed', top: 0, left: 0, zIndex: 2999, pointerEvents: 'none',
          x: ringX, y: ringY, translateX: '-50%', translateY: '-50%',
          width: 30, height: 30, borderRadius: '50%',
          border: '1px solid rgba(108,99,255,0.9)',
          mixBlendMode: 'screen', willChange: 'transform, opacity',
        }}
      />
    </>
  )
}

'use client'

import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps, type MotionStyle } from 'framer-motion'
import { MAGNETIC_RADIUS, MAGNETIC_SPRING, MAGNETIC_STRENGTH } from '@/lib/motion'

interface MagneticButtonProps extends Omit<HTMLMotionProps<'button'>, 'style'> {
  children: ReactNode
  primary?: boolean
  style?: React.CSSProperties
}

/** Primary CTA that drifts toward the cursor within a 40px radius (transform only). */
export function MagneticButton({
  children,
  primary = true,
  style,
  className,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const x = useSpring(useMotionValue(0), MAGNETIC_SPRING)
  const y = useSpring(useMotionValue(0), MAGNETIC_SPRING)

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    const dist = Math.hypot(dx, dy)
    if (dist > MAGNETIC_RADIUS + Math.max(rect.width, rect.height) / 2) {
      x.set(0)
      y.set(0)
      return
    }
    x.set(dx * MAGNETIC_STRENGTH)
    y.set(dy * MAGNETIC_STRENGTH)
  }

  return (
    <motion.button
      ref={ref}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={() => { x.set(0); y.set(0) }}
      style={{
        x,
        y,
        willChange: 'transform',
        border: primary ? 'none' : '1px solid rgba(72,198,239,0.5)',
        background: primary ? 'linear-gradient(90deg,#6c63ff,#48c6ef)' : 'transparent',
        color: primary ? '#fff' : '#48c6ef',
        borderRadius: 32,
        padding: '1rem 2.4rem',
        fontSize: '1.05rem',
        fontWeight: 700,
        cursor: 'pointer',
        fontFamily: 'inherit',
        boxShadow: primary ? '0 8px 32px rgba(108,99,255,0.4)' : 'none',
        transition: 'opacity 180ms cubic-bezier(0.16,1,0.3,1)',
        ...(style as MotionStyle),
      }}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

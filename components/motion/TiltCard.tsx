'use client'

import { useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring, type MotionStyle } from 'framer-motion'
import { MICRO_TRANSITION, TILT_MAX_DEG, TILT_SPRING } from '@/lib/motion'

interface TiltCardProps {
  children: ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
}

/**
 * Product card that tilts toward the cursor (±12°) with a pointer-following
 * specular highlight and a lift shadow. Only transforms and opacity animate.
 */
export function TiltCard({ children, className, style, onClick }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [glare, setGlare] = useState({ x: 50, y: 50 })

  const rotateX = useSpring(useMotionValue(0), TILT_SPRING)
  const rotateY = useSpring(useMotionValue(0), TILT_SPRING)
  const lift = useSpring(useMotionValue(0), TILT_SPRING)

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    rotateY.set((px - 0.5) * 2 * TILT_MAX_DEG)
    rotateX.set((0.5 - py) * 2 * TILT_MAX_DEG)
    setGlare({ x: px * 100, y: py * 100 })
    lift.set(-8)
  }

  const handleLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    lift.set(0)
    setHovered(false)
  }

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={ref}
        className={className}
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={handleLeave}
        style={{
          ...(style as MotionStyle),
          rotateX,
          rotateY,
          y: lift,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          position: 'relative',
        }}
      >
        {children}
        {/* Specular highlight follows the pointer; opacity-only animation */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: hovered && !reduced ? 0.55 : 0 }}
          transition={MICRO_TRANSITION}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.28), rgba(108,99,255,0.12) 35%, transparent 70%)`,
            mixBlendMode: 'screen',
          }}
        />
        {/* Lift shadow on a separate opacity-animated layer */}
        <motion.div
          aria-hidden
          initial={false}
          animate={{ opacity: hovered && !reduced ? 1 : 0 }}
          transition={MICRO_TRANSITION}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            boxShadow: '0 26px 60px rgba(108,99,255,0.32)',
            zIndex: -1,
          }}
        />
      </motion.div>
    </div>
  )
}

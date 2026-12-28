'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from 'framer-motion'
import { parallaxRange, type DepthLayer } from '@/lib/motion'

interface ParallaxLayerProps {
  /** far = 0.2x, mid = 0.5x, near = 0.9x scroll depth. */
  depth: DepthLayer
  distance?: number
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}

/** Transform-only parallax layer driven by scroll progress. Disabled under reduced motion. */
export function ParallaxLayer({
  depth,
  distance,
  className,
  style,
  children,
}: ParallaxLayerProps) {
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const [from, to] = parallaxRange(depth, distance)
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [from, to])

  return (
    <motion.div className={className} style={{ ...(style as MotionStyle), y, willChange: 'transform' }}>
      {children}
    </motion.div>
  )
}

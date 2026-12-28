'use client'

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { reducedRevealItem, revealContainer, revealItem } from '@/lib/motion'

interface RevealSectionProps extends Omit<HTMLMotionProps<'section'>, 'variants'> {
  children: React.ReactNode
  /** Stagger overrides the default 80ms children cadence when provided. */
  stagger?: number
}

/** Fades, rises and de-blurs as it enters the viewport; children stagger by 80ms. */
export function RevealSection({ children, stagger, ...rest }: RevealSectionProps) {
  const reduced = useReducedMotion()
  const container = stagger
    ? { ...revealContainer, visible: { transition: { staggerChildren: stagger } } }
    : revealContainer

  return (
    <motion.section
      variants={container}
      initial={reduced ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      {...rest}
    >
      {children}
    </motion.section>
  )
}

export function RevealItem({ children, ...rest }: Omit<HTMLMotionProps<'div'>, 'variants'>) {
  const reduced = useReducedMotion()
  return (
    <motion.div variants={reduced ? reducedRevealItem : revealItem} {...rest}>
      {children}
    </motion.div>
  )
}

'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT_EXPO } from '@/lib/motion'

interface TextRevealProps {
  text: string
  className?: string
  as?: 'h1' | 'h2'
  gradient?: boolean
  stagger?: number
}

/** Splits a headline into words that rise out of an overflow mask, one word at a time. */
export function TextReveal({
  text,
  className,
  as = 'h1',
  gradient = false,
  stagger = 0.08,
}: TextRevealProps) {
  const reduced = useReducedMotion()
  const words = text.split(' ')
  const Tag = motion[as]

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          style={{
            display: 'inline-block',
            overflow: 'hidden',
            verticalAlign: 'bottom',
            marginRight: '0.24em',
            paddingBottom: '0.08em',
          }}
        >
          <motion.span
            style={{
              display: 'inline-block',
              background: gradient ? 'linear-gradient(90deg,#6c63ff,#48c6ef,#ff6b9d)' : undefined,
              WebkitBackgroundClip: gradient ? 'text' : undefined,
              WebkitTextFillColor: gradient ? 'transparent' : undefined,
            }}
            initial={reduced ? { opacity: 0 } : { y: '115%', opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { y: '0%', opacity: 1 }}
            transition={{
              duration: reduced ? 0.2 : 0.9,
              delay: reduced ? 0 : i * stagger,
              ease: EASE_OUT_EXPO,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

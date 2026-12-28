'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

interface CountUpProps {
  to: number
  formatter?: (value: number) => string
  className?: string
}

/** Animated stat counter driven by useSpring (transform-free text interpolation). */
export function CountUp({ to, formatter, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const value = useMotionValue(0)
  const spring = useSpring(value, { stiffness: 60, damping: 18 })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (inView) value.set(to)
  }, [inView, to, value])

  useEffect(() => spring.on('change', (v) => setDisplay(reduced ? to : v)), [spring, reduced, to])

  return (
    <span ref={ref} className={className}>
      {formatter ? formatter(display) : Math.round(display).toLocaleString()}
    </span>
  )
}

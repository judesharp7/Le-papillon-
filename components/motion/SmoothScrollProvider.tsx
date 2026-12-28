'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { useMotionValue, useScroll, type MotionValue } from 'framer-motion'
import { prefersReducedMotion } from '@/lib/motion'

interface ScrollMotionContextValue {
  /** Normalised scroll progress [0, 1], synced with Framer Motion's useScroll. */
  progress: MotionValue<number>
  /** Instantaneous scroll velocity (px/frame), used by the 3D scenes. */
  velocity: MotionValue<number>
  reducedMotion: boolean
  lenis: Lenis | null
}

const ScrollMotionContext = createContext<ScrollMotionContextValue>({
  progress: null as unknown as MotionValue<number>,
  velocity: null as unknown as MotionValue<number>,
  reducedMotion: false,
  lenis: null,
})

export function useScrollMotion() {
  return useContext(ScrollMotionContext)
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { scrollYProgress } = useScroll()
  const velocity = useMotionValue(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (reducedMotion || prefersReducedMotion()) {
      // Native scrolling and zero parallax for reduced-motion users.
      velocity.set(0)
      return
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    })
    lenisRef.current = lenis
    setLenisInstance(lenis)

    lenis.on('scroll', ({ velocity: v }: { velocity: number }) => {
      velocity.set(v)
    })

    let raf = 0
    const frame = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
      setLenisInstance(null)
      velocity.set(0)
    }
  }, [reducedMotion, velocity])

  return (
    <ScrollMotionContext.Provider
      value={{ progress: scrollYProgress, velocity, reducedMotion, lenis: lenisInstance }}
    >
      {children}
    </ScrollMotionContext.Provider>
  )
}

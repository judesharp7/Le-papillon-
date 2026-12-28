import type { Transition, Variants } from 'framer-motion'

/**
 * Tuning constants for the Le Papillon motion system.
 * See MOTION.md for how to adjust these without touching components.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

/** 180ms ease-out-expo micro-interaction used on every interactive element. */
export const MICRO_TRANSITION: Transition = {
  duration: 0.18,
  ease: EASE_OUT_EXPO,
}

/** Scroll parallax depth multipliers: far / mid / near. */
export const DEPTH_LAYERS = {
  far: 0.2,
  mid: 0.5,
  near: 0.9,
} as const

export type DepthLayer = keyof typeof DEPTH_LAYERS

/** Total travel (px) at depth 1.0 across the hero scroll range. */
export const PARALLAX_DISTANCE = 320

/** Card tilt limits and spring feel. */
export const TILT_MAX_DEG = 12
export const TILT_SPRING = { stiffness: 180, damping: 20, mass: 0.6 } as const

/** Magnetic CTA radius (px) and drift strength. */
export const MAGNETIC_RADIUS = 40
export const MAGNETIC_STRENGTH = 0.35
export const MAGNETIC_SPRING = { stiffness: 220, damping: 18, mass: 0.5 } as const

/** Custom cursor trailing ring spring. */
export const CURSOR_SPRING = { stiffness: 260, damping: 28, mass: 0.4 } as const

/** Scroll velocity → 3D distortion multiplier. */
export const VELOCITY_DISTORTION = 0.0008
export const BASE_DISTORTION = 0.12
export const MAX_DISTORTION = 0.55

/** Curtain wipe timing (seconds). */
export const CURTAIN_DURATION = 0.72

/** 3D canvas DPR ceiling. */
export const CANVAS_DPR: [number, number] = [1, 1.75]

export const revealContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
}

/** Fade + rise + de-blur (transform/opacity/filter only; no layout props). */
export const revealItem: Variants = {
  hidden: { opacity: 0, y: 36, filter: 'blur(12px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: EASE_OUT_EXPO },
  },
}

export const reducedRevealItem: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
}

/** Maps scroll progress [0,1] to a transform-only offset for a depth layer. */
export function parallaxRange(depth: DepthLayer, distance = PARALLAX_DISTANCE): [number, number] {
  const travel = distance * DEPTH_LAYERS[depth]
  return [travel, -travel]
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

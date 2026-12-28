'use client'

import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CURTAIN_DURATION, EASE_OUT_EXPO } from '@/lib/motion'

/**
 * Violet-to-cyan curtain wipe on route changes.
 * Animates transform and opacity only; rendered in the root layout.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const reduced = useReducedMotion()

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -18 }}
          transition={{ duration: reduced ? 0.15 : 0.45, ease: EASE_OUT_EXPO }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {!reduced && (
        <AnimatePresence>
          <motion.div
            key={`curtain-${pathname}`}
            aria-hidden
            initial={{ y: '-100%', opacity: 1 }}
            animate={{ y: '100%', opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: CURTAIN_DURATION, ease: EASE_OUT_EXPO }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2000,
              pointerEvents: 'none',
              background: 'linear-gradient(135deg, #6c63ff 0%, #48c6ef 55%, #ff6b9d 100%)',
              willChange: 'transform, opacity',
            }}
          />
        </AnimatePresence>
      )}
    </>
  )
}

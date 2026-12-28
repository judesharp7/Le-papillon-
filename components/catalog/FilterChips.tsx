'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { MICRO_TRANSITION } from '@/lib/motion'

export interface ChipOption {
  id: string
  label: string
  icon?: string
}

interface FilterChipsProps {
  title: string
  options: ChipOption[]
  active: string
  onChange: (id: string) => void
}

/** Animated filter chips (transform/opacity only; no layout animation). */
export function FilterChips({ title, options, active, onChange }: FilterChipsProps) {
  const reduced = useReducedMotion()

  return (
    <div style={{ marginBottom: '1.15rem' }}>
      <div
        style={{
          fontSize: '0.72rem',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: 'var(--text-subtle)',
          marginBottom: '0.6rem',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
        {options.map((opt) => {
          const selected = active === opt.id
          return (
            <motion.button
              key={opt.id}
              type="button"
              className="lp-chip lp-micro"
              data-active={selected}
              data-cursor="interactive"
              onClick={() => onChange(opt.id)}
              whileTap={reduced ? undefined : { scale: 0.96 }}
              transition={MICRO_TRANSITION}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              style={{ transformOrigin: 'center' }}
            >
              {opt.icon && <span aria-hidden>{opt.icon}</span>}
              <span>{opt.label}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

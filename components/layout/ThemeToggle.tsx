'use client'

import { useEffect, useState } from 'react'
import { MICRO_TRANSITION } from '@/lib/motion'
import { motion } from 'framer-motion'

/** Dark-mode-first toggle to a light "editorial" theme using the same tokens. */
export function ThemeToggle() {
  const [editorial, setEditorial] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem('lp-theme')
    if (saved === 'editorial') {
      setEditorial(true)
      document.documentElement.setAttribute('data-theme', 'editorial')
    }
  }, [])

  const toggle = () => {
    const next = !editorial
    setEditorial(next)
    document.documentElement.setAttribute('data-theme', next ? 'editorial' : 'dark')
    window.localStorage.setItem('lp-theme', next ? 'editorial' : 'dark')
  }

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileTap={{ scale: 0.95 }}
      transition={MICRO_TRANSITION}
      aria-label={editorial ? 'Switch to dark theme' : 'Switch to editorial light theme'}
      title={editorial ? 'Dark atelier' : 'Editorial light'}
      data-cursor="interactive"
      className="lp-glass lp-micro"
      style={{
        borderRadius: 24,
        padding: '0.5rem 0.85rem',
        fontSize: '0.8rem',
        cursor: 'pointer',
        color: 'var(--text)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
      }}
    >
      <span aria-hidden>{editorial ? '☾' : '☀'}</span>
      <span>{editorial ? 'Atelier' : 'Editorial'}</span>
    </motion.button>
  )
}

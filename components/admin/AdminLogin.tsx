'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ButterflyMark } from '@/components/layout/ButterflyMark'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { EASE_OUT_EXPO, MICRO_TRANSITION } from '@/lib/motion'

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, phone, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Unable to sign in.')
        return
      }
      setPassword('')
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(18,20,32,0.7)',
    border: '1px solid rgba(108,99,255,0.3)',
    borderRadius: 14,
    padding: '0.85rem 1rem',
    color: 'var(--text)',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        position: 'relative',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at 50% 30%, #23243a 0%, #181a20 72%)',
      }}
    >
      <div aria-hidden style={{
        position: 'absolute', width: 420, height: 420, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(108,99,255,0.22), transparent 70%)',
        filter: 'blur(40px)', top: '8%', left: '18%', pointerEvents: 'none',
      }} />
      <div aria-hidden style={{
        position: 'absolute', width: 380, height: 380, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(72,198,239,0.18), transparent 70%)',
        filter: 'blur(40px)', bottom: '8%', right: '18%', pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
        className="lp-glass"
        style={{
          position: 'relative', width: '100%', maxWidth: 460, borderRadius: 28,
          padding: '2.5rem 2.25rem', boxShadow: '0 30px 90px rgba(108,99,255,0.2)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
          <ButterflyMark size={68} />
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.26em', textTransform: 'uppercase', color: '#48c6ef', marginTop: '0.8rem' }}>
            Private · Owner Only
          </div>
          <h1 className="lp-heading" style={{ fontSize: '2rem', margin: '0.4rem 0 0.5rem', color: 'var(--text)' }}>
            Atelier Dashboard
          </h1>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.88rem', margin: 0, lineHeight: 1.6 }}>
            Sign in with your owner email, phone number and password to view traffic, sales and profit.
          </p>
        </div>

        <hr className="lp-hairline" style={{ marginBottom: '1.6rem' }} />

        {!configured && (
          <div style={{
            background: 'rgba(255,107,157,0.1)', border: '1px solid rgba(255,107,157,0.35)',
            borderRadius: 14, padding: '0.9rem 1rem', marginBottom: '1.4rem',
            color: '#ffb3cc', fontSize: '0.8rem', lineHeight: 1.6,
          }}>
            <strong>Owner login is not configured yet.</strong> Set <code>ADMIN_EMAIL</code>,{' '}
            <code>ADMIN_PHONE</code>, <code>ADMIN_PASSWORD_HASH</code> and{' '}
            <code>ADMIN_SESSION_SECRET</code> in Vercel → Settings → Environment Variables, then redeploy.
          </div>
        )}

        <form onSubmit={submit} style={{ display: 'grid', gap: '1.05rem' }}>
          <label style={{ display: 'block' }}>
            <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Email address</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={inputStyle}
              className="lp-micro"
            />
          </label>

          <label style={{ display: 'block' }}>
            <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Phone number</span>
            <input
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000"
              style={inputStyle}
              className="lp-micro"
            />
          </label>

          <label style={{ display: 'block' }}>
            <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Password</span>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your secret password"
                style={{ ...inputStyle, paddingRight: '4.2rem' }}
                className="lp-micro"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="lp-micro"
                style={{
                  position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: '#a89fff', fontSize: '0.76rem', cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={MICRO_TRANSITION}
              role="alert"
              style={{
                background: 'rgba(255,51,102,0.12)', border: '1px solid rgba(255,51,102,0.4)',
                borderRadius: 12, padding: '0.7rem 0.9rem', color: '#ff8fa8', fontSize: '0.84rem',
              }}
            >
              {error}
            </motion.div>
          )}

          <div style={{ marginTop: '0.4rem' }}>
            <MagneticButton
              type="submit"
              disabled={loading || !configured}
              style={{ width: '100%', padding: '0.95rem 1.5rem', opacity: loading || !configured ? 0.5 : 1 }}
            >
              {loading ? 'Verifying…' : 'Unlock Dashboard 🦋'}
            </MagneticButton>
          </div>
        </form>

        <p style={{ textAlign: 'center', fontSize: '0.74rem', color: 'var(--text-subtle)', margin: '1.4rem 0 0' }}>
          Your credentials are checked on the server and never stored in the browser.
        </p>
      </motion.div>
    </div>
  )
}

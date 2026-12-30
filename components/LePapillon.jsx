'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { CATEGORIES, FLASH_DEALS, formatPrice, generateRef } from '@/lib/catalog'
import { HeroSection } from '@/components/sections/HeroSection'
import { CollectionsScene } from '@/components/sections/CollectionsScene'
import { ProductGridSection } from '@/components/catalog/ProductGridSection'
import { ProductModal } from '@/components/catalog/ProductModal'
import { SizeChartModal } from '@/components/catalog/SizeChartModal'
import { ButterflyMark } from '@/components/layout/ButterflyMark'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { MagneticButton } from '@/components/motion/MagneticButton'
import { RevealItem, RevealSection } from '@/components/motion/RevealSection'
import { TiltCard } from '@/components/motion/TiltCard'

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/\D/g, '')
const EMAIL = (process.env.NEXT_PUBLIC_EMAIL || '').trim()

// ─── FLASH DEALS ───────────────────────────────────────────────────────────────
const FlashDeals = ({ onAddToCart }) => {
  const [time, setTime] = useState(4 * 3600 + 23 * 60 + 45)
  useEffect(() => {
    const t = setInterval(() => setTime((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  const h = String(Math.floor(time / 3600)).padStart(2, '0')
  const m = String(Math.floor((time % 3600) / 60)).padStart(2, '0')
  const s = String(time % 60).padStart(2, '0')

  return (
    <RevealSection style={{ padding: '3rem 1.5rem' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto' }}>
        <RevealItem style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <h2 className="lp-heading" style={{ fontSize: '2rem', color: 'var(--text)', margin: 0 }}>
            ⚡ Flash Deals
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ends in:</span>
            {[h, m, s].map((v, i) => (
              <span key={i} style={{
                background: 'linear-gradient(135deg, #6c63ff, #48c6ef)', color: '#fff',
                padding: '0.3rem 0.6rem', borderRadius: 8, fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: 700,
              }}>{v}</span>
            ))}
          </div>
        </RevealItem>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
          {FLASH_DEALS.map((p) => (
            <RevealItem key={p.id}>
              <TiltCard className="lp-glass" style={{ borderRadius: 16, overflow: 'hidden', cursor: 'pointer' }}>
                <div style={{ position: 'relative', height: 180 }}>
                  <img src={p.image} alt={p.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: 10, left: 10, background: 'linear-gradient(90deg,#ff3366,#ff6b9d)', color: '#fff', borderRadius: 20, padding: '0.2rem 0.8rem', fontSize: '0.75rem', fontWeight: 700 }}>{p.badge}</span>
                  <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,51,102,0.9)', color: '#fff', borderRadius: 20, padding: '0.2rem 0.7rem', fontSize: '0.75rem', fontWeight: 700 }}>
                    -{Math.round((1 - p.price / p.oldPrice) * 100)}%
                  </span>
                </div>
                <div style={{ padding: '0.9rem' }}>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.4rem', lineHeight: 1.35 }}>{p.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)' }}>{formatPrice(p.price)}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textDecoration: 'line-through' }}>{formatPrice(p.oldPrice)}</span>
                  </div>
                  <button onClick={() => onAddToCart(p)} className="lp-micro" style={{
                    width: '100%', background: 'linear-gradient(90deg,#6c63ff,#48c6ef)',
                    color: '#fff', border: 'none', borderRadius: 24, padding: '0.55rem',
                    fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
                  }}>Add to Cart</button>
                </div>
              </TiltCard>
            </RevealItem>
          ))}
        </div>
      </div>
    </RevealSection>
  )
}

// ─── CART DRAWER ───────────────────────────────────────────────────────────────
const CartDrawer = ({ cart, onClose, onRemove, onUpdateQty, onCheckout }) => {
  const total = cart.reduce((sum, i) => sum + i.price * (i.qty || 1), 0)
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 900, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
      <div className="lp-glass" style={{
        position: 'relative', width: 'min(420px, 100vw)', height: '100%', overflow: 'auto',
        borderRadius: 0, color: 'var(--text)', padding: '1.5rem', display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="lp-heading" style={{ margin: 0 }}>Cart ({cart.length})</h2>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', cursor: 'pointer' }}>✕</button>
        </div>
        {cart.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-subtle)' }}>
            <ButterflyMark size={60} />
            <p style={{ marginTop: '1rem' }}>Your cart is empty</p>
          </div>
        ) : (
          <>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {cart.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.75rem', background: 'rgba(108,99,255,0.08)', borderRadius: 16, padding: '0.75rem', border: '1px solid rgba(108,99,255,0.18)' }}>
                  <img src={item.image} alt={item.name} style={{ width: 70, height: 80, objectFit: 'cover', borderRadius: 10 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text)', fontWeight: 500 }}>{item.name}</div>
                    {item.selectedSize && <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Size: {item.selectedSize}</div>}
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginTop: '0.4rem' }}>{formatPrice(item.price)}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
                      <button onClick={() => onUpdateQty(idx, -1)} style={{ background: 'rgba(108,99,255,0.2)', border: 'none', borderRadius: '50%', width: 24, height: 24, color: '#fff', cursor: 'pointer' }}>−</button>
                      <span style={{ color: '#fff', fontSize: '0.9rem' }}>{item.qty || 1}</span>
                      <button onClick={() => onUpdateQty(idx, 1)} style={{ background: 'rgba(108,99,255,0.2)', border: 'none', borderRadius: '50%', width: 24, height: 24, color: '#fff', cursor: 'pointer' }}>+</button>
                      <button onClick={() => onRemove(idx)} style={{ background: 'rgba(255,51,102,0.15)', border: 'none', borderRadius: '50%', width: 24, height: 24, color: '#ff6680', cursor: 'pointer', marginLeft: 'auto' }}>🗑</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid rgba(108,99,255,0.2)', paddingTop: '1rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
                <span>Total:</span><span>{formatPrice(total)}</span>
              </div>
              <button onClick={onCheckout} className="lp-micro" style={{
                width: '100%', background: 'linear-gradient(90deg,#6c63ff,#48c6ef)',
                color: '#fff', border: 'none', borderRadius: 28, padding: '1rem',
                fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
              }}>Checkout →</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ─── CHECKOUT MODAL (payment flow unchanged) ──────────────────────────────────
const CheckoutModal = ({ cart, onClose, onOrderPlaced }) => {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', state: '', card: '', expiry: '', cvv: '' })
  const [errors, setErrors] = useState({})
  const total = cart.reduce((sum, i) => sum + i.price * (i.qty || 1), 0)
  const ref = useRef(generateRef())

  const validate = () => {
    const e = {}
    if (step === 1) {
      if (!form.name.trim()) e.name = 'Required'
      if (!form.email.includes('@')) e.email = 'Valid email required'
      if (!form.phone.trim()) e.phone = 'Required'
      if (!form.address.trim()) e.address = 'Required'
    }
    if (step === 2) {
      if (form.card.replace(/\s/g, '').length < 16) e.card = '16-digit card number required'
      if (!form.expiry.match(/^\d{2}\/\d{2}$/)) e.expiry = 'MM/YY format'
      if (form.cvv.length < 3) e.cvv = '3-digit CVV'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const Field = ({ label, field, placeholder, type = 'text' }) => (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>{label}</label>
      <input type={type} value={form[field]} placeholder={placeholder}
        onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
        style={{
          width: '100%', background: 'rgba(30,32,50,0.8)', border: `1px solid ${errors[field] ? '#ff6680' : 'rgba(108,99,255,0.3)'}`,
          borderRadius: 12, padding: '0.7rem 1rem', color: '#fff', fontSize: '0.9rem', outline: 'none',
          fontFamily: 'inherit', boxSizing: 'border-box',
        }} />
      {errors[field] && <div style={{ fontSize: '0.75rem', color: '#ff6680', marginTop: '0.25rem' }}>{errors[field]}</div>}
    </div>
  )

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', padding: '1rem' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="lp-glass" style={{ borderRadius: 24, maxWidth: 500, width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '2rem', color: 'var(--text)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 className="lp-heading" style={{ margin: 0 }}>
            {step === 1 ? 'Delivery Details' : step === 2 ? 'Payment' : 'Confirm'}
          </h2>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 34, height: 34, color: '#fff', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: s <= step ? 'linear-gradient(90deg,#6c63ff,#48c6ef)' : 'rgba(108,99,255,0.2)' }} />
          ))}
        </div>
        <div style={{ background: 'rgba(108,99,255,0.1)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 12, padding: '0.75rem 1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Order Reference</span>
          <span style={{ fontFamily: 'monospace', color: '#48c6ef', fontWeight: 700 }}>{ref.current}</span>
        </div>
        {step === 1 && (
          <>
            <Field label="Full Name" field="name" placeholder="Jane Doe" />
            <Field label="Email" field="email" placeholder="jane@email.com" type="email" />
            <Field label="Phone" field="phone" placeholder="+234..." type="tel" />
            <Field label="Delivery Address" field="address" placeholder="123 Main Street..." />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Field label="City" field="city" placeholder="Lagos" />
              <Field label="State" field="state" placeholder="Lagos State" />
            </div>
            <button onClick={() => validate() && setStep(2)} className="lp-micro" style={{ width: '100%', background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', color: '#fff', border: 'none', borderRadius: 24, padding: '1rem', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Continue to Payment →
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <Field label="Card Number" field="card" placeholder="1234 5678 9012 3456" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Field label="Expiry (MM/YY)" field="expiry" placeholder="12/27" />
              <Field label="CVV" field="cvv" placeholder="123" />
            </div>
            <div style={{ background: 'rgba(72,198,239,0.08)', border: '1px solid rgba(72,198,239,0.2)', borderRadius: 12, padding: '0.75rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Secured by 256-bit SSL encryption.
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setStep(1)} className="lp-chip lp-micro" style={{ flex: 1 }}>← Back</button>
              <button onClick={() => validate() && setStep(3)} className="lp-micro" style={{ flex: 2, background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', color: '#fff', border: 'none', borderRadius: 24, padding: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Review Order →</button>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            {cart.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid rgba(108,99,255,0.1)', fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.name} × {item.qty || 1}</span>
                <span style={{ color: 'var(--text)', fontWeight: 700 }}>{formatPrice(item.price * (item.qty || 1))}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0 1.5rem', fontWeight: 700, color: 'var(--text)', fontSize: '1.1rem' }}>
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={() => setStep(2)} className="lp-chip lp-micro" style={{ flex: 1 }}>← Back</button>
              <button onClick={() => validate() && onOrderPlaced({ ref: ref.current, form, total })} className="lp-micro" style={{ flex: 2, background: 'linear-gradient(90deg,#ff6b9d,#6c63ff)', color: '#fff', border: 'none', borderRadius: 24, padding: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                Place Order
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ─── ORDER SUCCESS ─────────────────────────────────────────────────────────────
const OrderSuccess = ({ order, onClose }) => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)', padding: '1rem' }}>
    <div className="lp-glass" style={{ borderRadius: 28, maxWidth: 480, width: '100%', padding: '2.5rem', textAlign: 'center', color: 'var(--text)' }}>
      <ButterflyMark size={76} />
      <h2 className="lp-heading" style={{ margin: '0.8rem 0 0.5rem', fontSize: '1.8rem' }}>Order Placed!</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Thank you {order.form.name}! Your Le Papillon order is confirmed.</p>
      <div style={{ background: 'linear-gradient(90deg, rgba(108,99,255,0.15), rgba(72,198,239,0.15))', border: '1px solid rgba(108,99,255,0.4)', borderRadius: 16, padding: '1.2rem', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Your Tracking Reference</div>
        <div style={{ fontFamily: 'monospace', fontSize: '1.5rem', fontWeight: 700, color: '#48c6ef' }}>{order.ref}</div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
        {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi! I just placed an order on Le Papillon 🦋\nReference: ${order.ref}\nAmount: ${formatPrice(order.total)}\nName: ${order.form.name}\n\nPlease confirm my order and delivery details.`)}`}
          target="_blank" rel="noopener noreferrer" className="lp-micro" style={{
            background: '#25D366', color: '#fff', borderRadius: 24, padding: '0.8rem 1.5rem',
            fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem',
          }}>WhatsApp Us</a>}
        <button onClick={onClose} className="lp-micro" style={{ background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', color: '#fff', border: 'none', borderRadius: 24, padding: '0.8rem 1.5rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>Continue Shopping</button>
      </div>
    </div>
  </div>
)

// ─── CHAT WIDGET ───────────────────────────────────────────────────────────────
const ChatWidget = ({ orderRef }) => {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hello! Welcome to Le Papillon support. I'm here to help with your order, sizing, or anything else!", time: new Date() },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = () => {
    if (!input.trim()) return
    setMessages((m) => [...m, { from: 'user', text: input, time: new Date() }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMessages((m) => [...m, { from: 'bot', text: 'Your reference number helps us respond faster. You can also reach us directly on WhatsApp or email.', time: new Date() }])
      setTyping(false)
    }, 1000)
  }

  const whatsappMsg = `Hi! Le Papillon Customer Support 🦋\nRef: ${orderRef || 'No order yet'}\nMessage: ${input || '[my message]'}`

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} className="lp-micro" style={{
        position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 800,
        width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #48c6ef)',
        border: 'none', cursor: 'pointer', fontSize: '1.4rem', boxShadow: '0 8px 24px rgba(108,99,255,0.5)',
      }}>{open ? '✕' : '💬'}</button>
      {open && (
        <div className="lp-glass" style={{
          position: 'fixed', bottom: '6.5rem', right: '2rem', zIndex: 800,
          width: 'min(370px, calc(100vw - 2rem))', borderRadius: 24, color: 'var(--text)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden', maxHeight: '75vh',
        }}>
          <div style={{ background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', padding: '1rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ButterflyMark size={32} animated={false} />
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Le Papillon Support</div>
              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.72rem' }}>Online — typically replies in minutes</div>
            </div>
          </div>
          {orderRef && (
            <div style={{ background: 'rgba(108,99,255,0.15)', padding: '0.6rem 1.2rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Tracking: <strong style={{ color: '#48c6ef', fontFamily: 'monospace' }}>{orderRef}</strong>
            </div>
          )}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '80%', padding: '0.6rem 0.9rem', borderRadius: msg.from === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  background: msg.from === 'user' ? 'linear-gradient(90deg,#6c63ff,#48c6ef)' : 'rgba(30,32,50,0.9)',
                  color: '#fff', fontSize: '0.88rem', lineHeight: 1.5,
                }}>{msg.text}</div>
              </div>
            ))}
            {typing && <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Typing…</div>}
            <div ref={endRef} />
          </div>
          <div style={{ borderTop: '1px solid rgba(108,99,255,0.15)', padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem' }}>
            {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(whatsappMsg)}`} target="_blank" rel="noopener noreferrer"
              style={{ flex: 1, background: '#25D366', color: '#fff', borderRadius: 12, padding: '0.5rem', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none', textAlign: 'center' }}>WhatsApp</a>}
            {EMAIL && <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Le Papillon Order Enquiry - Ref: ${orderRef || 'New Customer'}`)}`}
              style={{ flex: 1, background: 'rgba(108,99,255,0.2)', color: 'var(--text)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 12, padding: '0.5rem', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none', textAlign: 'center' }}>Email</a>}
          </div>
          <div style={{ padding: '0 1rem 1rem', display: 'flex', gap: '0.5rem' }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder={orderRef ? `Message with ref ${orderRef}…` : 'Type your message…'}
              style={{ flex: 1, background: 'rgba(30,32,50,0.8)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 20, padding: '0.65rem 1rem', color: '#fff', fontSize: '0.88rem', outline: 'none' }} />
            <button onClick={sendMessage} style={{ background: 'linear-gradient(90deg,#6c63ff,#48c6ef)', border: 'none', borderRadius: '50%', width: 40, height: 40, color: '#fff', cursor: 'pointer' }}>➤</button>
          </div>
        </div>
      )}
    </>
  )
}

// ─── HEADER ────────────────────────────────────────────────────────────────────
const Header = ({ cartCount, onCartOpen, searchTerm, onSearch }) => {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <header className="lp-glass" style={{
      position: 'sticky', top: 0, zIndex: 500, borderRadius: 0,
      borderLeft: 'none', borderRight: 'none', borderTop: 'none',
      padding: '0.75rem 1.5rem',
      background: scrolled ? 'rgba(24,26,32,0.96)' : undefined,
    }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link href="/" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: 'var(--text)' }}>
          <ButterflyMark size={36} />
          <span className="lp-heading" style={{ fontSize: '1.3rem', whiteSpace: 'nowrap', letterSpacing: '0.02em' }}>Le Papillon</span>
        </Link>
        <div style={{ flex: 1, maxWidth: 420, position: 'relative' }}>
          <input value={searchTerm} onChange={(e) => onSearch(e.target.value)} placeholder="Search styles, heritage, fabrics…"
            style={{ width: '100%', background: 'rgba(30,32,50,0.55)', border: '1px solid rgba(108,99,255,0.25)', borderRadius: 24, padding: '0.6rem 1rem 0.6rem 2.6rem', color: 'var(--text)', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', fontSize: '0.85rem', color: 'var(--text-subtle)' }}>🔍</span>
        </div>
        <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link href="/collections" className="lp-micro" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem' }}>Collections</Link>
          <a href="#seasons" className="lp-micro" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem' }}>Seasons</a>
          <Link href="/admin" className="lp-micro" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem' }}>Admin</Link>
          <ThemeToggle />
        </nav>
        <button onClick={onCartOpen} className="lp-micro" style={{
          position: 'relative', background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)',
          borderRadius: 24, padding: '0.55rem 1.1rem', color: 'var(--text)', cursor: 'pointer',
          fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'inherit',
        }}>
          Cart
          {cartCount > 0 && (
            <span style={{ background: 'linear-gradient(90deg,#ff3366,#ff6b9d)', color: '#fff', borderRadius: '50%', width: 20, height: 20, fontSize: '0.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cartCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}

// ─── FOOTER ────────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer style={{ background: 'rgba(16,17,28,0.94)', borderTop: '1px solid rgba(108,99,255,0.15)', padding: '3rem 1.5rem 2rem', color: 'var(--text)' }}>
    <div style={{ maxWidth: 1240, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <ButterflyMark size={30} />
            <span className="lp-heading" style={{ fontSize: '1.1rem' }}>Le Papillon</span>
          </div>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.88rem', lineHeight: 1.7 }}>Premium clothing inspired by the butterfly&apos;s elegance and Nigerian craft.</p>
        </div>
        {[
          { title: 'Collections', links: CATEGORIES.filter((c) => c.group === 'heritage').slice(0, 5).map((c) => c.label) },
          { title: 'Support', links: ['Track Order', 'Returns', 'Size Guide', 'Made to Measure'] },
          { title: 'Company', links: ['About Us', 'Sustainability', 'Press', 'Atelier Admin'] },
        ].map((col) => (
          <div key={col.title}>
            <div style={{ color: 'var(--text)', fontWeight: 700, marginBottom: '1rem', fontSize: '0.9rem' }}>{col.title}</div>
            {col.links.map((l) => (
              <div key={l} style={{ color: 'var(--text-subtle)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{l}</div>
            ))}
          </div>
        ))}
      </div>
      <hr className="lp-hairline" style={{ marginBottom: '1.5rem' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ color: 'var(--text-subtle)', fontSize: '0.85rem' }}>© 2026 Le Papillon. All rights reserved.</div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" style={{ color: '#25D366', fontSize: '1.25rem', textDecoration: 'none' }}>WhatsApp</a>}
          {EMAIL && <a href={`mailto:${EMAIL}`} style={{ color: '#48c6ef', fontSize: '0.88rem', textDecoration: 'none' }}>{EMAIL}</a>}
        </div>
      </div>
    </div>
  </footer>
)

// ─── MAIN APP ──────────────────────────────────────────────────────────────────
export default function LePapillon() {
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [successOrder, setSuccessOrder] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewProduct, setViewProduct] = useState(null)
  const [orderRef, setOrderRef] = useState(null)
  const [sizeChartSystem, setSizeChartSystem] = useState(null)

  // Sync cart with /collections route additions
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('lp-cart')
      if (raw) setCart(JSON.parse(raw))
    } catch { /* ignore */ }
    const sync = () => {
      try {
        const raw = window.localStorage.getItem('lp-cart')
        if (raw) setCart(JSON.parse(raw))
      } catch { /* ignore */ }
    }
    window.addEventListener('lp-cart-change', sync)
    return () => window.removeEventListener('lp-cart-change', sync)
  }, [])

  useEffect(() => {
    try { window.localStorage.setItem('lp-cart', JSON.stringify(cart)) } catch { /* ignore */ }
  }, [cart])

  const addToCart = useCallback((product) => {
    setCart((c) => {
      const idx = c.findIndex((i) => i.id === product.id && i.selectedSize === product.selectedSize)
      if (idx >= 0) {
        const updated = [...c]
        updated[idx] = { ...updated[idx], qty: (updated[idx].qty || 1) + (product.qty || 1) }
        return updated
      }
      return [...c, { ...product, qty: product.qty || 1 }]
    })
  }, [])

  const removeFromCart = (idx) => setCart((c) => c.filter((_, i) => i !== idx))
  const updateQty = (idx, delta) => setCart((c) => c.map((item, i) => (i === idx ? { ...item, qty: Math.max(1, (item.qty || 1) + delta) } : item)))

  const handleOrderPlaced = (order) => {
    setOrderRef(order.ref)
    setSuccessOrder(order)
    setCheckoutOpen(false)
    setCart([])
  }

  return (
    <div style={{ color: 'var(--text)' }}>
      <Header
        cartCount={cart.reduce((sum, i) => sum + (i.qty || 1), 0)}
        onCartOpen={() => setCartOpen(true)}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
      />

      <HeroSection onShop={() => document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })} />
      <hr className="lp-hairline" />

      <FlashDeals onAddToCart={addToCart} />
      <hr className="lp-hairline" />

      <CollectionsScene onExplore={() => document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' })} />
      <hr className="lp-hairline" />

      <ProductGridSection
        searchTerm={searchTerm}
        onAddToCart={addToCart}
        onView={setViewProduct}
      />
      <hr className="lp-hairline" />

      {/* About */}
      <RevealSection id="about" style={{ padding: '4rem 1.5rem' }}>
        <RevealItem className="lp-glass" style={{ maxWidth: 860, margin: '0 auto', borderRadius: 28, padding: '3rem', textAlign: 'center' }}>
          <ButterflyMark size={64} />
          <h2 className="lp-heading" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '1rem 0 0.75rem', color: 'var(--text)' }}>About Le Papillon</h2>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
            Le Papillon is a boutique clothing brand inspired by the beauty and transformation of butterflies.
            Our collections unite contemporary elegance with Nigerian textile heritage — Ankara, Aso-oke,
            Adire and hand-tailored silhouettes — crafted with respect for the makers and the cultures behind each garment.
          </p>
        </RevealItem>
      </RevealSection>

      <Footer />

      {viewProduct && (
        <ProductModal
          product={viewProduct}
          onClose={() => setViewProduct(null)}
          onAddToCart={(p) => { addToCart(p); setViewProduct(null) }}
          onSizeChart={(system) => setSizeChartSystem(system)}
        />
      )}
      {cartOpen && (
        <CartDrawer cart={cart} onClose={() => setCartOpen(false)} onRemove={removeFromCart} onUpdateQty={updateQty}
          onCheckout={() => { setCartOpen(false); setCheckoutOpen(true) }} />
      )}
      {checkoutOpen && cart.length > 0 && (
        <CheckoutModal cart={cart} onClose={() => setCheckoutOpen(false)} onOrderPlaced={handleOrderPlaced} />
      )}
      {successOrder && <OrderSuccess order={successOrder} onClose={() => setSuccessOrder(null)} />}
      <SizeChartModal
        open={Boolean(sizeChartSystem)}
        initialSystem={sizeChartSystem || 'UK'}
        onClose={() => setSizeChartSystem(null)}
      />

      <ChatWidget orderRef={orderRef} />
    </div>
  )
}

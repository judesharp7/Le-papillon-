import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Generate an unpredictable LP-XXXX-XXXX reference number using a CSPRNG. */
export function generateOrderRef(): string {
  const bytes = new Uint8Array(4)
  globalThis.crypto.getRandomValues(bytes)
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  return `LP-${hex.slice(0, 4)}-${hex.slice(4)}`
}

export function formatPrice(amount: number, currency = '₦'): string {
  return `${currency}${amount.toLocaleString('en-NG')}`
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function calcDiscount(price: number, oldPrice: number): number {
  return Math.round((1 - price / oldPrice) * 100)
}

/** WhatsApp deep link with order reference auto-filled; empty when not configured. */
export function whatsappLink(ref: string, name: string, total: number): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP?.replace(/\D/g, '')
  if (!phone) return ''
  const msg = encodeURIComponent(
    `Hi Le Papillon! 🦋\nOrder Reference: ${ref}\nName: ${name}\nTotal: ₦${Number(total).toLocaleString()}\n\nPlease confirm my order and delivery timeline.`
  )
  return `https://wa.me/${phone}?text=${msg}`
}

/** Email mailto link with order reference pre-filled; empty when not configured. */
export function emailLink(ref: string): string {
  const email = process.env.NEXT_PUBLIC_EMAIL?.trim()
  if (!email) return ''
  const subject = encodeURIComponent(`Le Papillon Order Enquiry — Ref: ${ref}`)
  const body = encodeURIComponent(
    `Hi Le Papillon Team,\n\nOrder Reference: ${ref}\n\n[Please describe your enquiry here]\n\nThank you`
  )
  return `mailto:${email}?subject=${subject}&body=${body}`
}

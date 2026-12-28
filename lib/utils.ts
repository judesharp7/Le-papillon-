import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Generate LP-XXXX-XXXX reference number */
export function generateOrderRef(): string {
  const chars = Math.random().toString(36).substring(2, 6).toUpperCase()
  const nums = Date.now().toString().slice(-4)
  return `LP-${chars}-${nums}`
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

/** WhatsApp deep link with order reference auto-filled */
export function whatsappLink(ref: string, name: string, total: number): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP || '2349133194677'
  const msg = encodeURIComponent(
    `Hi Le Papillon! 🦋\nOrder Reference: ${ref}\nName: ${name}\nTotal: ₦${Number(total).toLocaleString()}\n\nPlease confirm my order and delivery timeline.`
  )
  return `https://wa.me/${phone}?text=${msg}`
}

/** Email mailto link with order reference pre-filled */
export function emailLink(ref: string): string {
  const email = process.env.NEXT_PUBLIC_EMAIL || 'aniuchennajude@gmail.com'
  const subject = encodeURIComponent(`Le Papillon Order Enquiry — Ref: ${ref}`)
  const body = encodeURIComponent(
    `Hi Le Papillon Team,\n\nOrder Reference: ${ref}\n\n[Please describe your enquiry here]\n\nThank you`
  )
  return `mailto:${email}?subject=${subject}&body=${body}`
}

import type { Metadata } from 'next'
import './globals.css'
import { MotionProvider } from '@/components/motion/MotionProvider'
import { PageTransition } from '@/components/motion/PageTransition'
import { TrafficBeacon } from '@/components/layout/TrafficBeacon'

export const metadata: Metadata = {
  metadataBase: new URL('https://le-papillion-ng.vercel.app'),
  title: 'Le Papillon — Elegant Clothing',
  description: "Premium clothing inspired by the butterfly's elegance, including Nigerian heritage craftsmanship.",
  keywords: ['fashion', 'clothing', 'boutique', 'Le Papillon', 'butterfly', 'Ankara', 'Aso-oke', 'Adire'],
  openGraph: {
    title: 'Le Papillon',
    description: 'Unfold Your True Style',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, background: 'linear-gradient(135deg, #181a20 0%, #23243a 100%)', color: '#e0e6ff' }}>
        <MotionProvider>
          <PageTransition>{children}</PageTransition>
        </MotionProvider>
        <div className="lp-grain" aria-hidden />
        <TrafficBeacon />
      </body>
    </html>
  )
}

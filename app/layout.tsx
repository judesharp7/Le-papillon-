import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Le Papillon — Elegant Clothing',
  description: "Premium clothing inspired by the butterfly's elegance.",
  keywords: ['fashion', 'clothing', 'boutique', 'Le Papillon', 'butterfly'],
  openGraph: {
    title: 'Le Papillon',
    description: 'Unfold Your True Style',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, background: '#0d0e1a', color: '#e0e6ff' }}>
        {children}
      </body>
    </html>
  )
}

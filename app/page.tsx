'use client'
// Le Papillon — Homepage
// Lazy loads the main app component (avoids SSR issues with canvas/3D)

import dynamic from 'next/dynamic'

const LePapillon = dynamic(
  () => import('@/components/LePapillon'),
  {
    ssr: false,
    loading: () => (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #0d0e1a, #13152a)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', animation: 'flutter 1s infinite alternate ease-in-out' }}>🦋</div>
          <p style={{ color: '#6c63ff', marginTop: '1rem', fontSize: '1.1rem' }}>Loading Le Papillon…</p>
        </div>
      </div>
    ),
  }
)

export default function Home() {
  return <LePapillon />
}

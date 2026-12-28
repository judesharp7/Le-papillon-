'use client'
// Le Papillon — Homepage
// Lazy loads the main app component (avoids SSR issues with canvas/3D)

import dynamic from 'next/dynamic'
import { ButterflyLoader } from '@/components/layout/ButterflyLoader'

const LePapillon = dynamic(() => import('@/components/LePapillon'), {
  ssr: false,
  loading: () => <ButterflyLoader />,
})

export default function Home() {
  return <LePapillon />
}

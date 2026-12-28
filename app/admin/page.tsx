'use client'

import dynamic from 'next/dynamic'
import { ButterflyLoader } from '@/components/layout/ButterflyLoader'

const AdminDashboard = dynamic(() => import('@/components/admin/AdminDashboard'), {
  ssr: false,
  loading: () => <ButterflyLoader />,
})

export default function AdminPage() {
  return <AdminDashboard />
}

import { getAdminSession, isAdminConfigured } from '@/lib/admin-auth'
import { AdminLogin } from '@/components/admin/AdminLogin'
import { OwnerDashboard } from '@/components/admin/OwnerDashboard'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  if (!(await getAdminSession())) {
    return <AdminLogin configured={isAdminConfigured()} />
  }
  return <OwnerDashboard email={process.env.ADMIN_EMAIL} />
}

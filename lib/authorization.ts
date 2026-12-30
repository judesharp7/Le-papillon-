import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { getAdminSession } from './admin-auth'

export interface AuthenticatedUser {
  id: string
  email: string
  role: string
}

/**
 * Returns the signed-in NextAuth user, or null when unauthenticated / unconfigured.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  if (!process.env.NEXTAUTH_SECRET || !process.env.DATABASE_URL) return null
  try {
    const session = await getServerSession(authOptions)
    const user = session?.user as { id?: string; email?: string | null; role?: string } | undefined
    if (!user?.email) return null
    return {
      id: user.id || user.email.toLowerCase(),
      email: user.email.toLowerCase(),
      role: user.role || 'CUSTOMER',
    }
  } catch (error) {
    console.error('[auth] could not read session:', error)
    return null
  }
}

/**
 * True for the verified owner session (/admin) or a NextAuth user with the ADMIN role.
 * Used to gate privileged API mutations; never trusts client-supplied roles.
 */
export async function isAdminRequest(): Promise<boolean> {
  if (await getAdminSession()) return true
  const user = await getAuthenticatedUser()
  return user?.role === 'ADMIN'
}

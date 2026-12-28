/** Simple in-memory throttle for owner login attempts (per serverless instance). */
const attempts = new Map<string, { count: number; resetAt: number }>()
const MAX_ATTEMPTS = 8
const WINDOW_MS = 15 * 60 * 1000

export function allowLoginAttempt(key: string): boolean {
  const now = Date.now()
  const entry = attempts.get(key)
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    if (attempts.size > 2000) {
      attempts.forEach((v, k) => { if (v.resetAt < now) attempts.delete(k) })
    }
    return true
  }
  if (entry.count >= MAX_ATTEMPTS) return false
  entry.count += 1
  return true
}

export function resetLoginAttempts(key: string): void {
  attempts.delete(key)
}

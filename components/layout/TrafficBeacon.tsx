'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/** Anonymous page-view beacon for owner analytics; admin paths are excluded server-side. */
export function TrafficBeacon() {
  const pathname = usePathname()
  const lastSent = useRef<string>('')

  useEffect(() => {
    if (!pathname) return
    if (lastSent.current === pathname) return
    lastSent.current = pathname

    fetch('/api/traffic', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, referrer: document.referrer || null }),
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  return null
}

'use client'

import type { ReactNode } from 'react'
import { SmoothScrollProvider } from './SmoothScrollProvider'
import { CustomCursor } from './CustomCursor'

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <SmoothScrollProvider>
      {children}
      <CustomCursor />
    </SmoothScrollProvider>
  )
}

'use client'

import { useCallback, useEffect, useState } from 'react'

export interface CollectionOrder {
  id: string
  label: string
  season: 'summer' | 'autumn' | 'winter'
  subtitle: string
  image: string
  accent: string
}

export const DEFAULT_SCENES: CollectionOrder[] = [
  {
    id: 'summer',
    label: 'Summer Breeze',
    season: 'summer',
    subtitle: 'Airy linens, hand-dyed Adire and sunlit Ankara silhouettes.',
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
    accent: '#48c6ef',
  },
  {
    id: 'autumn',
    label: 'Autumn Whisper',
    season: 'autumn',
    subtitle: 'Woven Aso-oke, warm earth tones and structured heritage tailoring.',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=80',
    accent: '#ff6b9d',
  },
  {
    id: 'winter',
    label: 'Winter Elegance',
    season: 'winter',
    subtitle: 'Velvet cocoon coats, regal Agbada and luminous evening wear.',
    image: 'https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=1200&q=80',
    accent: '#6c63ff',
  },
]

const SCENES_KEY = 'lp-collection-scenes'
const CATEGORIES_KEY = 'lp-admin-categories'
const OCCASIONS_KEY = 'lp-admin-occasions'
const OVERRIDES_KEY = 'lp-admin-product-overrides'
const EVENT = 'lp-admin-change'

export interface ProductOverride {
  category?: string
  occasion?: string
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { key } }))
}

export function useAdminState() {
  const [scenes, setScenesState] = useState<CollectionOrder[]>(DEFAULT_SCENES)
  const [customCategories, setCustomCategoriesState] = useState<string[]>([])
  const [customOccasions, setCustomOccasionsState] = useState<string[]>([])
  const [productOverrides, setProductOverridesState] = useState<Record<number, ProductOverride>>({})

  useEffect(() => {
    const hydrate = () => {
      setScenesState(read(SCENES_KEY, DEFAULT_SCENES))
      setCustomCategoriesState(read(CATEGORIES_KEY, []))
      setCustomOccasionsState(read(OCCASIONS_KEY, []))
      setProductOverridesState(read(OVERRIDES_KEY, {}))
    }
    hydrate()
    window.addEventListener(EVENT, hydrate)
    window.addEventListener('storage', hydrate)
    return () => {
      window.removeEventListener(EVENT, hydrate)
      window.removeEventListener('storage', hydrate)
    }
  }, [])

  const setScenes = useCallback((next: CollectionOrder[]) => {
    setScenesState(next)
    write(SCENES_KEY, next)
  }, [])

  const setCustomCategories = useCallback((next: string[]) => {
    setCustomCategoriesState(next)
    write(CATEGORIES_KEY, next)
  }, [])

  const setCustomOccasions = useCallback((next: string[]) => {
    setCustomOccasionsState(next)
    write(OCCASIONS_KEY, next)
  }, [])

  const setProductOverrides = useCallback((next: Record<number, ProductOverride>) => {
    setProductOverridesState(next)
    write(OVERRIDES_KEY, next)
  }, [])

  return {
    scenes,
    setScenes,
    customCategories,
    setCustomCategories,
    customOccasions,
    setCustomOccasions,
    productOverrides,
    setProductOverrides,
  }
}

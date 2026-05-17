'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WidgetId = 'hero' | 'summary' | 'chart' | 'transactions'

const DEFAULT_ORDER: WidgetId[] = ['hero', 'summary', 'chart', 'transactions']

type WidgetState = {
  order: WidgetId[]
  setOrder: (order: WidgetId[]) => void
  moveWidget: (from: number, to: number) => void
  resetOrder: () => void
}

export const useWidgetStore = create<WidgetState>()(
  persist(
    (set) => ({
      order: [...DEFAULT_ORDER],

      setOrder: (order) => set({ order }),

      moveWidget: (from, to) =>
        set((state) => {
          const next = [...state.order]
          const [item] = next.splice(from, 1)
          next.splice(to, 0, item)
          return { order: next }
        }),

      resetOrder: () => set({ order: [...DEFAULT_ORDER] }),
    }),
    { name: 'be-rich-widgets' },
  ),
)

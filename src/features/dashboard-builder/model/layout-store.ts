import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { WIDGET_REGISTRY } from './widget-registry'
import type { WidgetConfig, WidgetType, WidgetWidth } from './types'

function createWidgetConfig(type: WidgetType, widthOverride?: WidgetWidth): WidgetConfig {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    width: widthOverride ?? WIDGET_REGISTRY[type].defaultWidth,
  }
}

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'default-hero', type: 'hero', width: 'full' },
  { id: 'default-domain-summary', type: 'domain-summary', width: 'full' },
  { id: 'default-flow-donut', type: 'flow-donut', width: 'half' },
  { id: 'default-category-bar', type: 'category-bar', width: 'half' },
  { id: 'default-cashflow-line', type: 'cashflow-line', width: 'full' },
  { id: 'default-transactions', type: 'transactions', width: 'full' },
]

type LayoutState = {
  widgets: WidgetConfig[]
  addWidget: (type: WidgetType) => void
  removeWidget: (id: string) => void
  updateWidget: (id: string, updates: Partial<Pick<WidgetConfig, 'width' | 'filters'>>) => void
  moveWidget: (from: number, to: number) => void
  resetToDefault: () => void
}

export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      widgets: DEFAULT_WIDGETS,
      addWidget: (type) =>
        set((s) => ({ widgets: [...s.widgets, createWidgetConfig(type)] })),
      removeWidget: (id) =>
        set((s) => ({ widgets: s.widgets.filter((w) => w.id !== id) })),
      updateWidget: (id, updates) =>
        set((s) => ({
          widgets: s.widgets.map((w) => (w.id === id ? { ...w, ...updates } : w)),
        })),
      moveWidget: (from, to) =>
        set((s) => {
          const next = [...s.widgets]
          const [moved] = next.splice(from, 1)
          next.splice(to, 0, moved)
          return { widgets: next }
        }),
      resetToDefault: () => set({ widgets: DEFAULT_WIDGETS }),
    }),
    { name: 'be-rich-layout' },
  ),
)

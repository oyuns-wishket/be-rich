import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock zustand persist middleware so tests run without localStorage
vi.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
}))

// Import after mock
const { useWidgetStore } = await import('../widget-store')

const DEFAULT_ORDER = ['hero', 'summary', 'chart', 'transactions']

function resetStore() {
  useWidgetStore.setState({ order: [...DEFAULT_ORDER] as ['hero', 'summary', 'chart', 'transactions'] })
}

describe('useWidgetStore', () => {
  beforeEach(() => {
    resetStore()
  })

  it('default order is [hero, summary, chart, transactions]', () => {
    const { order } = useWidgetStore.getState()
    expect(order).toEqual(DEFAULT_ORDER)
  })

  it('moveWidget(0, 2) moves first item to index 2', () => {
    useWidgetStore.getState().moveWidget(0, 2)
    const { order } = useWidgetStore.getState()
    // 'hero' removed from 0, inserted at 2
    // original: [hero, summary, chart, transactions]
    // after splice(0,1): [summary, chart, transactions]
    // after splice(2,0,'hero'): [summary, chart, hero, transactions]
    expect(order).toEqual(['summary', 'chart', 'hero', 'transactions'])
  })

  it('moveWidget(3, 0) moves last item to first', () => {
    useWidgetStore.getState().moveWidget(3, 0)
    const { order } = useWidgetStore.getState()
    // 'transactions' removed from 3, inserted at 0
    expect(order).toEqual(['transactions', 'hero', 'summary', 'chart'])
  })

  it('setOrder replaces entire order', () => {
    const newOrder = ['transactions', 'chart', 'summary', 'hero'] as const
    useWidgetStore.getState().setOrder([...newOrder])
    expect(useWidgetStore.getState().order).toEqual(newOrder)
  })

  it('resetOrder restores defaults', () => {
    useWidgetStore.getState().setOrder(['transactions', 'chart', 'summary', 'hero'])
    useWidgetStore.getState().resetOrder()
    expect(useWidgetStore.getState().order).toEqual(DEFAULT_ORDER)
  })
})

import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock zustand persist middleware so tests run without localStorage
vi.mock('zustand/middleware', () => ({
  persist: (fn: unknown) => fn,
}))

// Import after mock
const { usePeriodStore } = await import('../period-store')

function resetStore() {
  usePeriodStore.setState({
    periodType: 'this-month',
    customStart: null,
    customEnd: null,
  })
}

describe('usePeriodStore', () => {
  beforeEach(() => {
    resetStore()
  })

  it('default period is this-month', () => {
    const { periodType } = usePeriodStore.getState()
    expect(periodType).toBe('this-month')
  })

  it('getDateRange returns correct range for this-month', () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const expectedStart = `${year}${month}01`
    const expectedEnd = `${year}${month}${String(lastDay).padStart(2, '0')}`

    usePeriodStore.setState({ periodType: 'this-month' })
    const { start, end } = usePeriodStore.getState().getDateRange()

    expect(start).toBe(expectedStart)
    expect(end).toBe(expectedEnd)
  })

  it('getDateRange returns correct range for last-month', () => {
    const now = new Date()
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const year = lastMonthDate.getFullYear()
    const month = String(lastMonthDate.getMonth() + 1).padStart(2, '0')
    const lastDay = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0).getDate()
    const expectedStart = `${year}${month}01`
    const expectedEnd = `${year}${month}${String(lastDay).padStart(2, '0')}`

    usePeriodStore.setState({ periodType: 'last-month' })
    const { start, end } = usePeriodStore.getState().getDateRange()

    expect(start).toBe(expectedStart)
    expect(end).toBe(expectedEnd)
  })

  it('setCustomRange + getDateRange returns custom range', () => {
    usePeriodStore.getState().setCustomRange('20250101', '20250131')
    usePeriodStore.setState({ periodType: 'custom' })

    const { start, end } = usePeriodStore.getState().getDateRange()

    expect(start).toBe('20250101')
    expect(end).toBe('20250131')
  })

  it('setPeriodType changes periodType', () => {
    usePeriodStore.getState().setPeriodType('last-month')
    expect(usePeriodStore.getState().periodType).toBe('last-month')

    usePeriodStore.getState().setPeriodType('custom')
    expect(usePeriodStore.getState().periodType).toBe('custom')
  })
})

'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type PeriodType = 'this-month' | 'last-month' | 'custom'

type PeriodState = {
  periodType: PeriodType
  customStart: string | null // YYYYMMDD
  customEnd: string | null   // YYYYMMDD
  setPeriodType: (type: PeriodType) => void
  setCustomRange: (start: string, end: string) => void
  getDateRange: () => { start: string; end: string }
}

function toYYYYMMDD(year: number, month: number, day: number): string {
  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}${mm}${dd}`
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export const usePeriodStore = create<PeriodState>()(
  persist(
    (set, get) => ({
      periodType: 'this-month',
      customStart: null,
      customEnd: null,

      setPeriodType: (type) => set({ periodType: type }),

      setCustomRange: (start, end) =>
        set({ customStart: start, customEnd: end }),

      getDateRange: () => {
        const state = get()
        const now = new Date()
        const year = now.getFullYear()
        const month = now.getMonth() + 1 // 1-based

        if (state.periodType === 'this-month') {
          const lastDay = getDaysInMonth(year, month)
          return {
            start: toYYYYMMDD(year, month, 1),
            end: toYYYYMMDD(year, month, lastDay),
          }
        }

        if (state.periodType === 'last-month') {
          const lastMonthYear = month === 1 ? year - 1 : year
          const lastMonth = month === 1 ? 12 : month - 1
          const lastDay = getDaysInMonth(lastMonthYear, lastMonth)
          return {
            start: toYYYYMMDD(lastMonthYear, lastMonth, 1),
            end: toYYYYMMDD(lastMonthYear, lastMonth, lastDay),
          }
        }

        // custom
        return {
          start: state.customStart ?? toYYYYMMDD(year, month, 1),
          end: state.customEnd ?? toYYYYMMDD(year, month, getDaysInMonth(year, month)),
        }
      },
    }),
    { name: 'be-rich-period' },
  ),
)

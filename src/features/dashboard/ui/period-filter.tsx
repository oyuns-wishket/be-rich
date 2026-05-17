'use client'

import { cn } from '@/shared/ui'
import { usePeriodStore, type PeriodType } from '../model/period-store'

const PERIOD_OPTIONS: { label: string; value: PeriodType }[] = [
  { label: '이번달', value: 'this-month' },
  { label: '지난달', value: 'last-month' },
  { label: '직접 설정', value: 'custom' },
]

export function PeriodFilter({ className }: { className?: string }) {
  const { periodType, customStart, customEnd, setPeriodType, setCustomRange } =
    usePeriodStore()

  function handleCustomStart(e: React.ChangeEvent<HTMLInputElement>) {
    // Convert date input value (YYYY-MM-DD) to YYYYMMDD
    const val = e.target.value.replace(/-/g, '')
    setCustomRange(val, customEnd ?? val)
  }

  function handleCustomEnd(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.replace(/-/g, '')
    setCustomRange(customStart ?? val, val)
  }

  // Convert YYYYMMDD to YYYY-MM-DD for date input
  function toInputDate(yyyymmdd: string | null): string {
    if (!yyyymmdd || yyyymmdd.length !== 8) return ''
    return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Segment-like filter bar */}
      <div
        className={cn(
          'inline-flex rounded-[14px] p-[3px]',
          'bg-[rgba(255,255,255,0.06)] backdrop-blur-[30px]',
          'border-[0.5px] border-[rgba(255,255,255,0.08)]',
          'shadow-[inset_0_0.5px_0_rgba(255,255,255,0.06)]',
        )}
      >
        {PERIOD_OPTIONS.map(({ label, value }) => {
          const isActive = periodType === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setPeriodType(value)}
              className={cn(
                'px-4 py-[7px] rounded-[11px] text-[13px] cursor-pointer',
                'transition-all duration-[150ms] ease-[ease]',
                isActive
                  ? [
                      'bg-[rgba(255,255,255,0.1)]',
                      'text-[rgba(255,255,255,0.92)] font-semibold',
                      'shadow-[0_1px_4px_rgba(0,0,0,0.12),inset_0_0.5px_0_rgba(255,255,255,0.1)]',
                    ]
                  : 'text-[rgba(255,255,255,0.4)] font-medium',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Custom date range inputs */}
      {periodType === 'custom' && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={toInputDate(customStart)}
            onChange={handleCustomStart}
            className={cn(
              'flex-1 px-3 py-2 rounded-[10px] text-[13px]',
              'bg-[rgba(255,255,255,0.06)] backdrop-blur-[30px]',
              'border-[0.5px] border-[rgba(255,255,255,0.12)]',
              'text-[rgba(255,255,255,0.8)]',
              'transition-all duration-[150ms] ease-[ease]',
              'focus:outline-none focus:border-[rgba(255,255,255,0.25)]',
              '[color-scheme:dark]',
            )}
          />
          <span className="text-[rgba(255,255,255,0.4)] text-[13px] shrink-0">~</span>
          <input
            type="date"
            value={toInputDate(customEnd)}
            onChange={handleCustomEnd}
            className={cn(
              'flex-1 px-3 py-2 rounded-[10px] text-[13px]',
              'bg-[rgba(255,255,255,0.06)] backdrop-blur-[30px]',
              'border-[0.5px] border-[rgba(255,255,255,0.12)]',
              'text-[rgba(255,255,255,0.8)]',
              'transition-all duration-[150ms] ease-[ease]',
              'focus:outline-none focus:border-[rgba(255,255,255,0.25)]',
              '[color-scheme:dark]',
            )}
          />
        </div>
      )}
    </div>
  )
}

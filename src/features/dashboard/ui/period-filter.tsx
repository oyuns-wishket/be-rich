'use client'

import { useRef, useEffect, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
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

  const customBtnRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 })

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR hydration detection
    setMounted(true)
  }, [])

  const updatePosition = useCallback(() => {
    if (!customBtnRef.current) return
    const rect = customBtnRef.current.getBoundingClientRect()
    setPos({
      top: rect.bottom + 8,
      left: Math.max(16, rect.left),
    })
  }, [])

  useEffect(() => {
    if (periodType !== 'custom') return
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [periodType, updatePosition])

  useEffect(() => {
    if (periodType !== 'custom') return
    function handleClickOutside(e: MouseEvent) {
      if (
        popupRef.current && !popupRef.current.contains(e.target as Node) &&
        customBtnRef.current && !customBtnRef.current.contains(e.target as Node)
      ) {
        setPeriodType('this-month')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [periodType, setPeriodType])

  function handleCustomStart(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.replace(/-/g, '')
    setCustomRange(val, customEnd ?? val)
  }

  function handleCustomEnd(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value.replace(/-/g, '')
    setCustomRange(customStart ?? val, val)
  }

  function toInputDate(yyyymmdd: string | null): string {
    if (!yyyymmdd || yyyymmdd.length !== 8) return ''
    return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`
  }

  return (
    <div className={className}>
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
              ref={value === 'custom' ? customBtnRef : undefined}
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

      {periodType === 'custom' && mounted && createPortal(
        <div
          ref={popupRef}
          style={{ position: 'fixed', top: pos.top, left: pos.left }}
          className="z-50 rounded-[14px] bg-[rgba(255,255,255,0.1)] backdrop-blur-[60px] backdrop-saturate-[1.8] border-[0.5px] border-[rgba(255,255,255,0.2)] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.25),0_8px_32px_rgba(0,0,0,0.25)] p-4"
        >
          <div className="flex items-center gap-2.5">
            <input
              type="date"
              value={toInputDate(customStart)}
              onChange={handleCustomStart}
              className={cn(
                'px-3 py-2 rounded-[10px] text-[13px]',
                'bg-[rgba(255,255,255,0.08)]',
                'border-[0.5px] border-[rgba(255,255,255,0.15)]',
                'text-white',
                'transition-all duration-[150ms] ease-[ease]',
                'focus:outline-none focus:border-[rgba(255,255,255,0.3)]',
                '[color-scheme:dark]',
              )}
            />
            <span className="text-[rgba(255,255,255,0.5)] text-[13px] shrink-0">~</span>
            <input
              type="date"
              value={toInputDate(customEnd)}
              onChange={handleCustomEnd}
              className={cn(
                'px-3 py-2 rounded-[10px] text-[13px]',
                'bg-[rgba(255,255,255,0.08)]',
                'border-[0.5px] border-[rgba(255,255,255,0.15)]',
                'text-white',
                'transition-all duration-[150ms] ease-[ease]',
                'focus:outline-none focus:border-[rgba(255,255,255,0.3)]',
                '[color-scheme:dark]',
              )}
            />
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}

'use client'

import { GlassCard, cn } from '@/shared/ui'
import { formatKRW } from '@/shared/lib/format'

type SpendingItem = {
  category: string
  label: string
  amount: number
}

type SpendingChartProps = {
  data: SpendingItem[]
  className?: string
}

export function SpendingChart({ data, className }: SpendingChartProps) {
  const sorted = [...data]
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const max = sorted[0]?.amount ?? 0

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
        카테고리별 지출
      </p>

      {sorted.length === 0 ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          태그된 거래가 없습니다
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {sorted.map((item, idx) => {
            const widthPct = max > 0 ? (item.amount / max) * 100 : 0
            const opacity = Math.max(0.15, 1 - idx * 0.12)
            return (
              <div key={item.category} className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 w-10 shrink-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: '#818cf8', opacity }}
                  />
                  <span className="text-[11px] text-[var(--color-txt-secondary)] truncate">
                    {item.label}
                  </span>
                </div>

                <div className="flex-1 h-2.5 rounded-full bg-[var(--color-glass-sm-bg)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{
                      width: `${widthPct}%`,
                      background: 'linear-gradient(90deg, #818cf8, #a5b4fc)',
                      opacity,
                    }}
                  />
                </div>

                <span className="text-[11px] font-bold text-[var(--color-txt-primary)] w-14 text-right shrink-0">
                  {formatKRW(item.amount)}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </GlassCard>
  )
}

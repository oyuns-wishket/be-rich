'use client'

import { GlassCard, cn } from '@/shared/ui'
import { formatKRW } from '@/shared/lib/format'

type CashflowLineProps = {
  data: { month: string; income: number; expense: number }[]
  className?: string
}

export function CashflowLine({ data, className }: CashflowLineProps) {
  const maxValue = Math.max(
    ...data.flatMap((d) => [d.income, d.expense]),
    1,
  )

  return (
    <GlassCard className={cn('p-4', className)}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)]">
          월별 캐시플로우
        </p>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
            <span className="text-[10px] text-[var(--color-txt-secondary)]">수입</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[var(--color-txt-negative)]" />
            <span className="text-[10px] text-[var(--color-txt-secondary)]">지출</span>
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          캐시플로우 데이터가 없습니다
        </p>
      ) : (
        <div className="flex items-end gap-1.5 h-32">
          {data.map((d) => {
            const incomeHeight = (d.income / maxValue) * 100
            const expenseHeight = (d.expense / maxValue) * 100
            return (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-0.5">
                <div className="flex items-end gap-0.5 w-full h-24">
                  {/* Income bar */}
                  <div className="flex-1 flex items-end justify-center">
                    <div
                      className="w-full max-w-3 rounded-t-sm transition-[height] duration-500 ease-out"
                      style={{
                        height: `${incomeHeight}%`,
                        background: 'var(--color-accent)',
                      }}
                      title={`수입: ${formatKRW(d.income)}`}
                    />
                  </div>
                  {/* Expense bar */}
                  <div className="flex-1 flex items-end justify-center">
                    <div
                      className="w-full max-w-3 rounded-t-sm transition-[height] duration-500 ease-out"
                      style={{
                        height: `${expenseHeight}%`,
                        background: 'var(--color-txt-negative)',
                      }}
                      title={`지출: ${formatKRW(d.expense)}`}
                    />
                  </div>
                </div>
                <span className="text-[9px] text-[var(--color-txt-secondary)] mt-1">
                  {d.month}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </GlassCard>
  )
}

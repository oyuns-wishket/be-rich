'use client'

import { GlassCard, AmountText, cn } from '@/shared/ui'

type ReviewQueueProps = {
  items: {
    id: string
    name: string
    amount: number
    category: string
    confidence: number
  }[]
  onReview?: (id: string) => void
  className?: string
}

export function ReviewQueue({ items, onReview, className }: ReviewQueueProps) {
  const visible = items.slice(0, 10)

  return (
    <GlassCard className={cn('p-4', className)}>
      <div className="flex items-center gap-2 mb-3">
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)]">
          리뷰 대기
        </p>
        {items.length > 0 && (
          <span className="text-[10px] font-bold text-amber-400 bg-amber-400/15 rounded-full px-1.5 py-0.5 leading-none">
            {items.length}
          </span>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          리뷰할 거래가 없습니다 ✅
        </p>
      ) : (
        <div className="flex flex-col gap-1 max-h-80 overflow-y-auto">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onReview?.(item.id)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left w-full',
                'transition-colors duration-150 hover:bg-[var(--color-glass-sm-bg)]',
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-[12px] text-[var(--color-txt-primary)] truncate">
                  {item.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {/* Confidence bar */}
                  <div className="w-10 h-1 rounded-full bg-[var(--color-glass-sm-bg)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)]"
                      style={{ width: `${item.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-[var(--color-txt-secondary)]">
                    {Math.round(item.confidence * 100)}%
                  </span>
                  <span className="text-[9px] text-[var(--color-txt-secondary)] bg-[var(--color-glass-sm-bg)] rounded px-1 py-px">
                    {item.category}
                  </span>
                </div>
              </div>

              <AmountText amount={-Math.abs(item.amount)} className="text-[11px] shrink-0" />
            </button>
          ))}
        </div>
      )}
    </GlassCard>
  )
}

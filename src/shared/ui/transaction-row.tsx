'use client'

import { GlassCheckbox } from './glass-checkbox'
import { AmountText } from './amount-text'
import { cn } from './cn'

export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  tagCategory?: string
  tagLabel?: string
  reviewPending?: boolean
}

type TransactionRowProps = {
  data: TransactionRowData
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onTagClick?: () => void
  tagSlot?: React.ReactNode
  className?: string
}

export function TransactionRow({ data, checked, onCheckedChange, onTagClick, tagSlot, className }: TransactionRowProps) {
  return (
    <div
      className={cn(
        'flex items-center min-w-0 px-5 py-3.5',
        'border-b-[0.5px] border-[var(--color-divider)]',
        'transition-colors duration-150',
        'hover:bg-[var(--color-row-hover)]',
        'last:border-b-0',
        className,
      )}
    >
      <GlassCheckbox checked={checked} onChange={onCheckedChange} className="mr-3.5" />
      <span
        className="w-2 h-2 rounded-full mr-3 flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, var(--color-metallic-from), var(--color-metallic-to))' }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[var(--color-txt-primary)] truncate">{data.name}</div>
        <div className="text-[11px] text-[var(--color-txt-secondary)]">{data.meta}</div>
      </div>
      <AmountText amount={data.amount} className="mr-3.5 text-sm" />
      <div className="relative">
        {onTagClick ? (
          <button
            type="button"
            onClick={onTagClick}
            className="cursor-pointer hover:opacity-80 transition-opacity"
          >
            {data.tagCategory && data.tagLabel ? (
              <span className={cn(
                'inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border-[0.5px] text-[rgba(255,255,255,0.85)]',
                data.reviewPending
                  ? 'bg-[rgba(251,191,36,0.12)] border-[rgba(251,191,36,0.3)]'
                  : 'bg-[var(--color-tag-bg)] border-[var(--color-tag-border)]',
              )}>
                {data.tagLabel}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--color-txt-secondary)] px-2 py-0.5 rounded-full border-[0.5px] border-dashed border-[rgba(255,255,255,0.15)]">
                + 라벨
              </span>
            )}
          </button>
        ) : (
          data.tagCategory && data.tagLabel ? (
            <span className={cn(
              'inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border-[0.5px] text-[rgba(255,255,255,0.85)]',
              data.reviewPending
                ? 'bg-[rgba(251,191,36,0.12)] border-[rgba(251,191,36,0.3)]'
                : 'bg-[var(--color-tag-bg)] border-[var(--color-tag-border)]',
            )}>
              {data.tagLabel}
            </span>
          ) : null
        )}
        {tagSlot}
      </div>
    </div>
  )
}

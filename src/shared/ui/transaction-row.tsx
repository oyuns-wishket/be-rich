'use client'

import { GlassCheckbox } from './glass-checkbox'
import { AmountText } from './amount-text'
import { Tag, type TagCategory } from './tag'
import { cn } from './cn'

export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  dotColor: string
  tagCategory?: TagCategory
  tagLabel?: string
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
      <span className="w-2 h-2 rounded-full mr-3 flex-shrink-0" style={{ background: data.dotColor }} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[var(--color-txt-primary)] truncate">{data.name}</div>
        <div className="text-[11px] text-[var(--color-txt-secondary)]">{data.meta}</div>
      </div>
      <AmountText amount={data.amount} className="mr-3.5 text-sm" />
      <div className="relative">
        <button
          type="button"
          onClick={onTagClick}
          className="cursor-pointer hover:opacity-80 transition-opacity"
        >
          {data.tagCategory && data.tagLabel ? (
            <Tag category={data.tagCategory}>{data.tagLabel}</Tag>
          ) : (
            <span className="text-[11px] text-[var(--color-txt-secondary)] px-2 py-0.5 rounded-full border-[0.5px] border-dashed border-[rgba(255,255,255,0.15)]">
              + 태그
            </span>
          )}
        </button>
        {tagSlot}
      </div>
    </div>
  )
}

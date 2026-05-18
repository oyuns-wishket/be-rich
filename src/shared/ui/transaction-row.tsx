'use client'

import { useRef, useState, useEffect } from 'react'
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

function TagWithTooltip({
  label,
  reviewPending,
  onClick,
}: {
  label: string | undefined
  reviewPending?: boolean
  onClick?: () => void
}) {
  const textRef = useRef<HTMLSpanElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)

  useEffect(() => {
    const el = textRef.current
    if (el) {
      setIsTruncated(el.scrollWidth > el.clientWidth)
    }
  }, [label])

  const tagContent = label ? (
    <span
      ref={textRef}
      className={cn(
        'truncate max-w-full block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border-[0.5px] text-[rgba(255,255,255,0.85)]',
        reviewPending
          ? 'bg-[rgba(251,191,36,0.12)] border-[rgba(251,191,36,0.3)]'
          : 'bg-[var(--color-tag-bg)] border-[var(--color-tag-border)]',
      )}
    >
      {label}
    </span>
  ) : null

  const placeholder = !label ? (
    <span className="text-[11px] text-[var(--color-txt-secondary)] px-2 py-0.5 rounded-full border-[0.5px] border-dashed border-[rgba(255,255,255,0.15)]">
      + 라벨
    </span>
  ) : null

  const content = tagContent ?? placeholder

  if (!content) return null

  const inner = onClick ? (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer hover:opacity-80 transition-opacity max-w-full"
    >
      {content}
    </button>
  ) : (
    content
  )

  return (
    <div className="group/tag max-w-full flex justify-center">
      {inner}
      {isTruncated && label && (
        <div
          className={cn(
            'pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max -translate-x-1/2 translate-y-1',
            'rounded-[12px] px-3 py-1.5',
            'bg-[var(--color-glass-bg)] backdrop-blur-[40px] backdrop-saturate-[1.8]',
            'border-[0.5px] border-[var(--color-glass-border)]',
            'shadow-[inset_0_0.5px_0_var(--color-glass-highlight),0_4px_12px_rgba(0,0,0,0.3)]',
            'opacity-0 transition-[opacity,transform] duration-200',
            'group-hover/tag:opacity-100 group-hover/tag:translate-y-0',
          )}
        >
          <span className="text-[11px] font-medium text-[var(--color-txt-primary)] whitespace-nowrap">
            {label}
          </span>
        </div>
      )}
    </div>
  )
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
      <div className="shrink-0 flex items-center w-[200px]">
        <AmountText amount={data.amount} className="w-28 text-right shrink-0 text-sm" />
        <div className="relative flex-1 min-w-0 flex justify-center">
          <TagWithTooltip
            label={data.tagCategory && data.tagLabel ? data.tagLabel : undefined}
            reviewPending={data.reviewPending}
            onClick={onTagClick}
          />
          {tagSlot}
        </div>
      </div>
    </div>
  )
}

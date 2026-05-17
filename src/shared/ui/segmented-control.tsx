'use client'

import { GlassCard } from './glass-card'
import { cn } from './cn'

type SegmentedControlProps = {
  segments: string[]
  activeIndex: number
  onChange: (index: number) => void
  className?: string
}

export function SegmentedControl({ segments, activeIndex, onChange, className }: SegmentedControlProps) {
  return (
    <GlassCard variant="seg" className={cn('inline-flex p-[3px]', className)}>
      {segments.map((label, index) => (
        <button
          key={label}
          type="button"
          onClick={() => onChange(index)}
          className={cn(
            'px-4 py-[7px] rounded-[9px] text-[13px] cursor-pointer',
            'transition-all duration-200',
            index === activeIndex
              ? [
                  'bg-[var(--color-glass-hover)]',
                  'text-[var(--color-txt-primary)] font-semibold',
                  'shadow-[0_1px_4px_rgba(0,0,0,0.1),inset_0_0.5px_0_rgba(255,255,255,0.1)]',
                ]
              : 'text-[rgba(255,255,255,0.28)] font-medium',
          )}
        >
          {label}
        </button>
      ))}
    </GlassCard>
  )
}

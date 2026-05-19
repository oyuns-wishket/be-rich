'use client'

import { useState, type ReactNode } from 'react'
import { cn } from '@/shared/ui'
import type { WidgetWidth } from '../model/types'

const WIDTH_CLASSES: Record<WidgetWidth, string> = {
  quarter: 'basis-[calc(25%-0.5625rem)]',
  third: 'basis-[calc(33.333%-0.5rem)]',
  half: 'basis-[calc(50%-0.375rem)]',
  'two-thirds': 'basis-[calc(66.666%-0.25rem)]',
  full: 'basis-full',
}

type WidgetShellProps = {
  id: string
  width: WidgetWidth
  index: number
  onDragStart: (index: number) => void
  onDragOver: (index: number) => void
  onDragEnd: () => void
  isDragging: boolean
  isOver: boolean
  onSettings?: () => void
  onRemove?: () => void
  children: ReactNode
}

export function WidgetShell({
  id: _id,
  width,
  index,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
  isOver,
  onSettings,
  onRemove,
  children,
}: WidgetShellProps) {
  const [showActions, setShowActions] = useState(false)

  return (
    <div
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(index) }}
      onDragEnd={onDragEnd}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      className={cn(
        'relative min-w-0 transition-all duration-150',
        WIDTH_CLASSES[width],
        'max-md:!basis-full',
        isDragging && 'opacity-40 scale-[0.97]',
        isOver && 'border-t-2 border-[var(--color-accent)]',
      )}
    >
      {showActions && (
        <div className="absolute -top-2 right-1 z-10 flex gap-1">
          {onSettings && (
            <button
              type="button"
              onClick={onSettings}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors"
            >
              ⚙️
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-negative)] transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  )
}

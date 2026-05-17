import { type ReactNode } from 'react'
import { cn } from './cn'

export type TagCategory =
  | 'food'
  | 'transport'
  | 'subscription'
  | 'income'
  | 'shopping'
  | 'insurance'

const categoryColorMap: Record<TagCategory, string> = {
  food: 'text-[var(--color-tag-food)]',
  transport: 'text-[var(--color-tag-transport)]',
  subscription: 'text-[var(--color-tag-subscription)]',
  income: 'text-[var(--color-tag-income)]',
  shopping: 'text-[var(--color-tag-shopping)]',
  insurance: 'text-[var(--color-tag-insurance)]',
}

type TagProps = {
  category: TagCategory
  children: ReactNode
  className?: string
}

export function Tag({ category, children, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-block text-[11px] font-semibold',
        'px-2.5 py-0.5 rounded-md',
        'bg-[var(--color-tag-bg)]',
        'border-[0.5px] border-[var(--color-tag-border)]',
        categoryColorMap[category],
        className,
      )}
    >
      {children}
    </span>
  )
}

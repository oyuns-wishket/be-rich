import { type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './cn'

const glassVariants = cva('relative backdrop-saturate-[1.8] transition-all', {
  variants: {
    variant: {
      default: [
        'rounded-[18px]',
        'bg-[var(--color-glass-bg)]',
        'backdrop-blur-[40px]',
        'border-[0.5px] border-[var(--color-glass-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-highlight),0_1px_2px_rgba(0,0,0,0.15)]',
      ],
      sm: [
        'rounded-[14px]',
        'bg-[var(--color-glass-sm-bg)]',
        'backdrop-blur-[30px]',
        'border-[0.5px] border-[var(--color-glass-sm-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-sm-highlight)]',
      ],
      seg: [
        'rounded-[12px]',
        'bg-[var(--color-glass-seg-bg)]',
        'backdrop-blur-[25px]',
        'border-[0.5px] border-[var(--color-glass-seg-border)]',
        'shadow-[inset_0_0.5px_0_var(--color-glass-seg-highlight)]',
      ],
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

type GlassCardProps = {
  children: ReactNode
  className?: string
} & VariantProps<typeof glassVariants>

export function GlassCard({ children, variant, className }: GlassCardProps) {
  return (
    <div className={cn(glassVariants({ variant }), className)}>
      {children}
    </div>
  )
}

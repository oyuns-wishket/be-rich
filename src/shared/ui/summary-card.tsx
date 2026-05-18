import { type ReactNode } from 'react'
import { GlassCard } from './glass-card'
import { cn } from './cn'

type SummaryCardProps = {
  label: string
  children: ReactNode
  className?: string
}

export function SummaryCard({ label, children, className }: SummaryCardProps) {
  return (
    <GlassCard
      variant="sm"
      className={cn(
        'p-3.5 transition-all duration-250',
        'hover:bg-[var(--color-glass-hover)] hover:-translate-y-0.5',
        'hover:shadow-[inset_0_0.5px_0_rgba(255,255,255,0.2),0_8px_24px_rgba(0,0,0,0.15)]',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: 'linear-gradient(135deg, var(--color-metallic-from), var(--color-metallic-to))' }}
        />
        {label}
      </div>
      <div className="text-base font-bold text-[var(--color-txt-primary)] tracking-tight">
        {children}
      </div>
    </GlassCard>
  )
}

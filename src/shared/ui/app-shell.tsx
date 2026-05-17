import { type ReactNode } from 'react'
import { cn } from './cn'

type AppShellProps = {
  title: string
  date?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

export function AppShell({ title, date, action, children, className }: AppShellProps) {
  return (
    <div className={cn('max-w-[920px] mx-auto px-4 sm:px-6 lg:px-0 py-10 relative z-1', className)}>
      <header className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-[22px] font-bold text-[var(--color-txt-primary)]">{title}</h1>
        <div className="flex items-center gap-3">
          {date && (
            <span className="text-[13px] font-medium text-[var(--color-txt-secondary)]">{date}</span>
          )}
          {action}
        </div>
      </header>
      {children}
    </div>
  )
}

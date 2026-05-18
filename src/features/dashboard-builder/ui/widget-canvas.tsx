'use client'

import { cn } from '@/shared/ui'

type WidgetCanvasProps = {
  children: React.ReactNode
  className?: string
}

export function WidgetCanvas({ children, className }: WidgetCanvasProps) {
  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {children}
    </div>
  )
}

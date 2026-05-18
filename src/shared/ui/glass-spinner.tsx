import { cn } from './cn'

type GlassSpinnerProps = {
  label?: string
  className?: string
}

const DOT_DELAYS = ['0ms', '150ms', '300ms'] as const

export function GlassSpinner({ label, className }: GlassSpinnerProps) {
  return (
    <div role="status" className={cn('flex flex-col items-center gap-2 py-4', className)}>
      <div className="flex items-center gap-1.5">
        {DOT_DELAYS.map((delay) => (
          <span
            key={delay}
            className="w-1.5 h-1.5 rounded-full animate-bounce"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-light))',
              animationDelay: delay,
              animationDuration: '900ms',
            }}
          />
        ))}
      </div>
      {label && (
        <p className="text-[11px] text-[var(--color-txt-secondary)]">{label}</p>
      )}
    </div>
  )
}

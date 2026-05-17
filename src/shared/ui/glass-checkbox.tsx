'use client'

import { cn } from './cn'

type GlassCheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

export function GlassCheckbox({ checked, onChange, className }: GlassCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'w-[22px] h-[22px] rounded-[7px] flex-shrink-0',
        'flex items-center justify-center',
        'transition-all duration-200',
        checked
          ? [
              'bg-gradient-to-br from-[var(--color-checkbox-from)] to-[var(--color-checkbox-to)]',
              'border-transparent',
              'shadow-[0_2px_8px_rgba(99,102,241,0.35),inset_0_1px_0_rgba(255,255,255,0.2)]',
            ]
          : [
              'bg-[rgba(255,255,255,0.03)]',
              'border-[1.5px] border-[rgba(255,255,255,0.15)]',
            ],
        className,
      )}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 5.5L4 7.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

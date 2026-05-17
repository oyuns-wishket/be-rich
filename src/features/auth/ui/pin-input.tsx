'use client'

import { useRef } from 'react'
import { cn } from '@/shared/ui'

type PinInputProps = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: boolean
}

export function PinInput({ value, onChange, disabled = false, error = false }: PinInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  const focusIndex = (index: number) => {
    inputRefs.current[index]?.focus()
  }

  const handleChange = (index: number, inputValue: string) => {
    const digit = inputValue.replace(/\D/g, '').slice(-1)
    if (!digit) return

    const chars = value.split('')
    chars[index] = digit
    const next = chars.join('').slice(0, 6)
    onChange(next)

    if (index < 5) {
      focusIndex(index + 1)
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (value[index]) {
        const next = value.slice(0, index) + value.slice(index + 1)
        onChange(next)
      } else if (index > 0) {
        const next = value.slice(0, index - 1) + value.slice(index)
        onChange(next)
        focusIndex(index - 1)
      }
    }
  }

  return (
    <div className="flex gap-3 items-center justify-center">
      {Array.from({ length: 6 }, (_, i) => {
        const isFilled = i < value.length
        return (
          <div key={i} className="relative">
            <div
              className={cn(
                'w-12 h-12 rounded-full border transition-all duration-150',
                isFilled
                  ? 'bg-[rgba(255,255,255,0.9)] border-[rgba(255,255,255,0.6)] shadow-[0_0_12px_rgba(255,255,255,0.3)]'
                  : 'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.18)]',
                error && 'border-[rgba(252,165,165,0.7)]',
                !disabled && 'cursor-text'
              )}
              onClick={() => focusIndex(Math.min(i, value.length))}
              aria-hidden="true"
            />
            <input
              ref={(el) => { inputRefs.current[i] = el }}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={value[i] ?? ''}
              disabled={disabled}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onFocus={() => {
                const firstEmpty = Math.min(value.length, 5)
                if (i > firstEmpty) focusIndex(firstEmpty)
              }}
              className="absolute inset-0 opacity-0 w-full h-full cursor-text"
              aria-label={`PIN digit ${i + 1}`}
              autoComplete="one-time-code"
            />
          </div>
        )
      })}
    </div>
  )
}

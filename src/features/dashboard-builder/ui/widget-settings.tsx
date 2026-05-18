'use client'

import { useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/shared/ui'
import type { WidgetConfig, WidgetWidth } from '../model/types'
import { WIDGET_REGISTRY } from '../model/widget-registry'

const WIDTH_OPTIONS: { value: WidgetWidth; label: string }[] = [
  { value: 'quarter', label: '1/4' },
  { value: 'third', label: '1/3' },
  { value: 'half', label: '1/2' },
  { value: 'two-thirds', label: '2/3' },
  { value: 'full', label: '전체' },
]

type WidgetSettingsProps = {
  widget: WidgetConfig
  onUpdate: (updates: Partial<Pick<WidgetConfig, 'width' | 'filters'>>) => void
  onRemove: () => void
  onClose: () => void
}

export function WidgetSettings({ widget, onUpdate, onRemove, onClose }: WidgetSettingsProps) {
  const [width, setWidth] = useState(widget.width)
  const meta = WIDGET_REGISTRY[widget.type]

  const handleSave = () => {
    onUpdate({ width })
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative w-full max-w-sm mx-4 rounded-2xl overflow-hidden',
          'bg-[rgba(255,255,255,0.1)] backdrop-blur-[60px] backdrop-saturate-[1.8]',
          'border-[0.5px] border-[rgba(255,255,255,0.15)]',
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b-[0.5px] border-[var(--color-divider-strong)]">
          <h3 className="text-[14px] font-bold text-[var(--color-txt-primary)]">
            {meta.icon} {meta.label} 설정
          </h3>
          <button type="button" onClick={onClose} className="text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)]">✕</button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-[12px] font-medium text-[var(--color-txt-secondary)] mb-2">너비</p>
            <div className="flex gap-1.5">
              {WIDTH_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWidth(opt.value)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-[12px] font-medium transition-colors border-[0.5px]',
                    width === opt.value
                      ? 'bg-[var(--color-accent)] text-white border-transparent'
                      : 'bg-[var(--color-glass-sm-bg)] border-[var(--color-glass-sm-border)] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)]',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold bg-[var(--color-accent)] text-white hover:opacity-90 transition-opacity"
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => { onRemove(); onClose() }}
              className="px-4 py-2.5 rounded-xl text-[13px] font-medium text-[var(--color-txt-negative)] bg-[rgba(252,165,165,0.1)] border-[0.5px] border-[rgba(252,165,165,0.2)] hover:bg-[rgba(252,165,165,0.15)] transition-colors"
            >
              삭제
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

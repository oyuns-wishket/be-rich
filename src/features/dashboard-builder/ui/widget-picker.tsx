'use client'

import { cn } from '@/shared/ui'
import { WIDGET_REGISTRY } from '../model/widget-registry'
import type { WidgetType } from '../model/types'
import { createPortal } from 'react-dom'

const GROUPS = [
  { key: 'asset', label: '자산' },
  { key: 'spending', label: '지출 분석' },
  { key: 'advisor', label: 'AI 어드바이저' },
  { key: 'transaction', label: '거래' },
] as const

type WidgetPickerProps = {
  visible: boolean
  existingTypes: WidgetType[]
  onAdd: (type: WidgetType) => void
  onClose: () => void
}

export function WidgetPicker({ visible, existingTypes, onAdd, onClose }: WidgetPickerProps) {
  if (!visible) return null

  const allWidgets = Object.values(WIDGET_REGISTRY)

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative w-full max-w-lg mx-4 mb-4 rounded-2xl overflow-hidden',
          'bg-[rgba(255,255,255,0.1)] backdrop-blur-[60px] backdrop-saturate-[1.8]',
          'border-[0.5px] border-[rgba(255,255,255,0.15)]',
          'animate-slide-up',
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b-[0.5px] border-[var(--color-divider-strong)]">
          <h3 className="text-[15px] font-bold text-[var(--color-txt-primary)]">위젯 추가</h3>
          <button type="button" onClick={onClose} className="text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] text-lg">✕</button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {GROUPS.map((group) => {
            const widgets = allWidgets.filter((w) => w.group === group.key)
            if (widgets.length === 0) return null
            return (
              <div key={group.key}>
                <p className="text-[11px] font-medium text-[var(--color-txt-secondary)] mb-2 uppercase tracking-wider">{group.label}</p>
                <div className="grid grid-cols-2 gap-2">
                  {widgets.map((w) => {
                    const exists = existingTypes.includes(w.type)
                    return (
                      <button
                        key={w.type}
                        type="button"
                        disabled={exists}
                        onClick={() => { onAdd(w.type); onClose() }}
                        className={cn(
                          'flex items-start gap-2.5 p-3 rounded-xl text-left transition-colors',
                          'bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)]',
                          exists
                            ? 'opacity-30 cursor-not-allowed'
                            : 'hover:bg-[var(--color-glass-hover)] cursor-pointer',
                        )}
                      >
                        <span className="text-lg">{w.icon}</span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[var(--color-txt-primary)] truncate">{w.label}</div>
                          <div className="text-[11px] text-[var(--color-txt-secondary)] line-clamp-2">{w.description}</div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>,
    document.body,
  )
}

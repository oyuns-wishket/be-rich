'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { FLOW_LABELS, type FlowType } from '../model/types'
import { useLabelStore } from '../model/label-store'
import { useCategoryStore } from '../model/category-store'

type LabelEditorProps = {
  transactionId: string
  storeName: string
  onClose: () => void
  onCorrected?: () => void
}

export function LabelEditor({ transactionId, storeName, onClose, onCorrected }: LabelEditorProps) {
  const label = useLabelStore((s) => s.labels[transactionId])
  const correctLabel = useLabelStore((s) => s.correctLabel)
  const setLabel = useLabelStore((s) => s.setLabel)
  const categories = useCategoryStore((s) => s.categories)

  const [flow, setFlow] = useState<FlowType>(label?.flow ?? 'variable-expense')
  const [category, setCategory] = useState(label?.category ?? 'other')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(label?.tags ?? [])

  const anchorRef = useRef<HTMLDivElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 })

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR hydration detection
    setMounted(true)
  }, [])

  const updatePosition = useCallback(() => {
    if (!anchorRef.current) return
    const rect = anchorRef.current.getBoundingClientRect()
    setPos({
      top: rect.bottom + 8,
      right: Math.max(16, window.innerWidth - rect.right),
    })
  }, [])

  useEffect(() => {
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [updatePosition])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const handleAddTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !tags.includes(trimmed) && tags.length < 3) {
      setTags([...tags, trimmed])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSave = () => {
    const isCorrection = !!label
    if (isCorrection) {
      correctLabel(transactionId, storeName, { flow, category, tags })
    } else {
      setLabel(transactionId, {
        flow,
        category,
        tags,
        confidence: 1,
        source: 'user',
      })
    }
    onClose()
    if (isCorrection && onCorrected) onCorrected()
  }

  const flowEntries = Object.entries(FLOW_LABELS) as [FlowType, string][]

  return (
    <>
      <div ref={anchorRef} className="absolute right-0 top-full" />

      {mounted && createPortal(
        <div
          ref={popupRef}
          style={{ position: 'fixed', top: pos.top, right: pos.right }}
          className="z-50 w-80 rounded-[18px] bg-[rgba(255,255,255,0.1)] backdrop-blur-[60px] backdrop-saturate-[1.8] border-[0.5px] border-[rgba(255,255,255,0.2)] shadow-[inset_0_0.5px_0_rgba(255,255,255,0.25),0_8px_32px_rgba(0,0,0,0.25)] p-5"
        >
          <div className="text-xs font-semibold text-[rgba(255,255,255,0.5)] mb-2.5 tracking-wide uppercase">흐름</div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {flowEntries.map(([key, flowLabel]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFlow(key)}
                className={`text-xs px-3 py-1.5 rounded-[10px] border-[0.5px] transition-colors cursor-pointer ${
                  flow === key
                    ? 'bg-[rgba(255,255,255,0.2)] border-[rgba(255,255,255,0.35)] text-white font-medium'
                    : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.7)] hover:bg-[rgba(255,255,255,0.1)]'
                }`}
              >
                {flowLabel}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-[rgba(255,255,255,0.5)] mb-2.5 tracking-wide uppercase">카테고리</div>
          <div className="flex flex-wrap gap-1.5 mb-4 max-h-28 overflow-y-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`text-xs px-3 py-1.5 rounded-[10px] border-[0.5px] transition-colors cursor-pointer ${
                  category === cat.id
                    ? 'bg-[rgba(255,255,255,0.2)] border-[rgba(255,255,255,0.35)] text-white font-medium'
                    : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.7)] hover:bg-[rgba(255,255,255,0.1)]'
                }`}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-[rgba(255,255,255,0.5)] mb-2.5 tracking-wide uppercase">
            태그 (최대 3개)
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-[8px] bg-[rgba(255,255,255,0.12)] border-[0.5px] border-[rgba(255,255,255,0.15)] text-white"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-[rgba(255,255,255,0.5)] hover:text-white transition-colors cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          {tags.length < 3 && (
            <div className="flex gap-1.5 mb-4">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
                placeholder="태그 입력"
                className="flex-1 text-xs px-3 py-1.5 rounded-[10px] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] text-white placeholder:text-[rgba(255,255,255,0.35)] outline-none focus:border-[rgba(255,255,255,0.3)] transition-colors"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="text-xs px-3 py-1.5 rounded-[10px] bg-[rgba(255,255,255,0.08)] border-[0.5px] border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.14)] transition-colors cursor-pointer"
              >
                추가
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="w-full text-xs font-semibold py-2 rounded-[12px] bg-[rgba(255,255,255,0.15)] border-[0.5px] border-[rgba(255,255,255,0.25)] text-white hover:bg-[rgba(255,255,255,0.22)] transition-colors cursor-pointer"
          >
            저장
          </button>
        </div>,
        document.body,
      )}
    </>
  )
}

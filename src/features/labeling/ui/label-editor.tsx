'use client'

import { useState, useRef, useEffect } from 'react'
import { FLOW_LABELS, type FlowType } from '../model/types'
import { useLabelStore } from '../model/label-store'
import { useCategoryStore } from '../model/category-store'

type LabelEditorProps = {
  transactionId: string
  storeName: string
  onClose: () => void
}

export function LabelEditor({ transactionId, storeName, onClose }: LabelEditorProps) {
  const label = useLabelStore((s) => s.labels[transactionId])
  const correctLabel = useLabelStore((s) => s.correctLabel)
  const setLabel = useLabelStore((s) => s.setLabel)
  const categories = useCategoryStore((s) => s.categories)

  const [flow, setFlow] = useState<FlowType>(label?.flow ?? 'variable-expense')
  const [category, setCategory] = useState(label?.category ?? 'other')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(label?.tags ?? [])

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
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
    if (label) {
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
  }

  const flowEntries = Object.entries(FLOW_LABELS) as [FlowType, string][]

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-1 z-50 w-64 rounded-[14px] bg-[rgba(30,30,40,0.95)] backdrop-blur-[40px] border-[0.5px] border-[rgba(255,255,255,0.12)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] p-3.5"
    >
      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">흐름</div>
      <div className="flex flex-wrap gap-1 mb-3">
        {flowEntries.map(([key, flowLabel]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFlow(key)}
            className={`text-[10px] px-2 py-1 rounded-md border-[0.5px] transition-colors cursor-pointer ${
              flow === key
                ? 'bg-[rgba(255,255,255,0.15)] border-[rgba(255,255,255,0.3)] text-white'
                : 'bg-transparent border-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.06)]'
            }`}
          >
            {flowLabel}
          </button>
        ))}
      </div>

      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">카테고리</div>
      <div className="flex flex-wrap gap-1 mb-3 max-h-24 overflow-y-auto">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`text-[10px] px-2 py-1 rounded-md border-[0.5px] transition-colors cursor-pointer ${
              category === cat.id
                ? 'bg-[rgba(255,255,255,0.15)] border-[rgba(255,255,255,0.3)] text-white'
                : 'bg-transparent border-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.06)]'
            }`}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">
        태그 (최대 3개)
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.85)]"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(tag)}
              className="hover:text-white cursor-pointer"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      {tags.length < 3 && (
        <div className="flex gap-1 mb-3">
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
            className="flex-1 text-[11px] px-2 py-1 rounded-md bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.1)] text-white placeholder:text-[rgba(255,255,255,0.3)] outline-none focus:border-[rgba(255,255,255,0.25)]"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="text-[10px] px-2 py-1 rounded-md bg-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.12)] cursor-pointer"
          >
            추가
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="w-full text-[11px] font-semibold py-1.5 rounded-lg bg-[rgba(100,160,255,0.2)] border-[0.5px] border-[rgba(100,160,255,0.3)] text-[rgba(140,190,255,0.95)] hover:bg-[rgba(100,160,255,0.3)] transition-colors cursor-pointer"
      >
        저장
      </button>
    </div>
  )
}

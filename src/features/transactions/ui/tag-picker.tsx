'use client'

import { useState } from 'react'
import { Tag } from '@/shared/ui'
import { cn } from '@/shared/ui'
import { useTagStore, DEFAULT_TAG_OPTIONS, type TagEntry } from '../model/tag-store'

type TagPickerProps = {
  transactionId: string
  onClose: () => void
}

export function TagPicker({ transactionId, onClose }: TagPickerProps) {
  const { tags, setTag, removeTag } = useTagStore()
  const currentTag = tags[transactionId]
  const [customInput, setCustomInput] = useState('')

  const handleSelect = (entry: TagEntry) => {
    if (currentTag?.category === entry.category && currentTag?.label === entry.label) {
      removeTag(transactionId)
    } else {
      setTag(transactionId, entry)
    }
    onClose()
  }

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customInput.trim()) return
    setTag(transactionId, { category: 'food', label: customInput.trim() })
    onClose()
  }

  return (
    <div
      className={cn(
        'absolute right-0 top-full mt-1 z-50',
        'bg-[rgba(30,28,40,0.95)] backdrop-blur-xl',
        'border-[0.5px] border-[rgba(255,255,255,0.15)] rounded-xl',
        'shadow-lg p-2 min-w-[160px]'
      )}
    >
      <div className="flex flex-wrap gap-1 mb-2">
        {DEFAULT_TAG_OPTIONS.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => handleSelect(opt)}
            className={cn(
              'transition-opacity',
              currentTag?.label === opt.label ? 'opacity-100 ring-1 ring-white/30 rounded-full' : 'opacity-70 hover:opacity-100'
            )}
          >
            <Tag category={opt.category}>{opt.label}</Tag>
          </button>
        ))}
      </div>
      <form onSubmit={handleCustomSubmit} className="flex gap-1">
        <input
          type="text"
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          placeholder="커스텀 태그"
          className="flex-1 px-2 py-1 text-[11px] rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!customInput.trim()}
          className="px-2 py-1 text-[11px] rounded-lg bg-[rgba(255,255,255,0.1)] text-[var(--color-txt-primary)] disabled:opacity-40"
        >
          +
        </button>
      </form>
    </div>
  )
}

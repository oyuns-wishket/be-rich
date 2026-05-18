'use client'

import { useLabelStore } from '../model/label-store'

type ReviewBadgeProps = {
  className?: string
}

export function ReviewBadge({ className }: ReviewBadgeProps) {
  const reviewCount = useLabelStore((s) => {
    let count = 0
    for (const label of Object.values(s.labels)) {
      if (label.confidence < 0.7 && label.source !== 'user') count++
    }
    return count
  })

  if (reviewCount === 0) return null

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[rgba(251,191,36,0.15)] border-[0.5px] border-[rgba(251,191,36,0.3)] text-[rgba(251,191,36,0.9)] ${className ?? ''}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[rgba(251,191,36,0.8)]" />
      리뷰 대기 {reviewCount}건
    </span>
  )
}

'use client'

import { GlassCard, cn } from '@/shared/ui'
import { formatKRW } from '@/shared/lib/format'

type SavingsProgressProps = {
  goal: number
  current: number
  className?: string
}

const CIRCUMFERENCE = 2 * Math.PI * 45

function getProgressColor(pct: number): string {
  if (pct >= 80) return '#6ee7b7'
  if (pct >= 40) return '#fbbf24'
  return '#fca5a5'
}

export function SavingsProgress({ goal, current, className }: SavingsProgressProps) {
  if (goal === 0) {
    return (
      <GlassCard className={cn('p-4', className)}>
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
          저축 목표
        </p>
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          프로필에서 저축 목표를 설정하세요
        </p>
      </GlassCard>
    )
  }

  const pct = Math.min(Math.round((current / goal) * 100), 100)
  const color = getProgressColor(pct)
  const dashLength = (pct / 100) * CIRCUMFERENCE
  const dashGap = CIRCUMFERENCE - dashLength

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
        저축 목표
      </p>

      <div className="flex justify-center mb-3">
        <svg viewBox="0 0 120 120" className="w-28 h-28">
          {/* Background track */}
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="var(--color-glass-sm-bg)"
            strokeWidth="10"
          />
          {/* Progress arc */}
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeDasharray={`${dashLength} ${dashGap}`}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
          />
          <text
            x="60"
            y="56"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[18px] font-bold"
            fill={color}
          >
            {pct}%
          </text>
          <text
            x="60"
            y="72"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[var(--color-txt-secondary)] text-[7px]"
          >
            달성률
          </text>
        </svg>
      </div>

      <p className="text-center text-[11px] text-[var(--color-txt-secondary)]">
        <span className="font-bold text-[var(--color-txt-primary)]">{formatKRW(current)}</span>
        {' / '}
        {formatKRW(goal)}
      </p>
    </GlassCard>
  )
}

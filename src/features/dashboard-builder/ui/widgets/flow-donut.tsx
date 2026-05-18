'use client'

import { GlassCard, cn } from '@/shared/ui'
import { formatKRW } from '@/shared/lib/format'

type FlowDonutProps = {
  data: { flow: string; label: string; amount: number }[]
  className?: string
}

const COLORS = ['#818cf8', '#a5b4fc', '#c7d2fe'] as const

const CIRCUMFERENCE = 2 * Math.PI * 45

export function FlowDonut({ data, className }: FlowDonutProps) {
  const filtered = data.filter((d) => d.amount > 0)
  const total = filtered.reduce((sum, d) => sum + d.amount, 0)

  if (filtered.length === 0) {
    return (
      <GlassCard className={cn('p-4', className)}>
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
          지출 구성
        </p>
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          지출 데이터가 없습니다
        </p>
      </GlassCard>
    )
  }

  // Build arcs with cumulative offsets
  const arcs = filtered.map((item, idx) => {
    const ratio = item.amount / total
    const dashLength = ratio * CIRCUMFERENCE
    const dashGap = CIRCUMFERENCE - dashLength

    const offset = filtered
      .slice(0, idx)
      .reduce((acc, d) => acc + (d.amount / total) * CIRCUMFERENCE, 0)

    return {
      ...item,
      color: COLORS[idx % COLORS.length],
      dashArray: `${dashLength} ${dashGap}`,
      dashOffset: -offset,
    }
  })

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
        지출 구성
      </p>

      <div className="flex justify-center mb-3">
        <svg viewBox="0 0 120 120" className="w-28 h-28">
          {arcs.map((arc) => (
            <circle
              key={arc.flow}
              cx="60"
              cy="60"
              r="45"
              fill="none"
              stroke={arc.color}
              strokeWidth="12"
              strokeDasharray={arc.dashArray}
              strokeDashoffset={arc.dashOffset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
            />
          ))}
          <text
            x="60"
            y="58"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[var(--color-txt-primary)] text-[10px] font-bold"
          >
            {formatKRW(total)}
          </text>
          <text
            x="60"
            y="70"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-[var(--color-txt-secondary)] text-[7px]"
          >
            총 지출
          </text>
        </svg>
      </div>

      <div className="flex flex-col gap-1.5">
        {arcs.map((arc) => (
          <div key={arc.flow} className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: arc.color }}
            />
            <span className="text-[11px] text-[var(--color-txt-secondary)] flex-1 truncate">
              {arc.label}
            </span>
            <span className="text-[11px] font-bold text-[var(--color-txt-primary)]">
              {formatKRW(arc.amount)}
            </span>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

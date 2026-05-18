'use client'

import { GlassCard, cn } from '@/shared/ui'

type ScoreCardProps = {
  score: number | null
  status: 'green' | 'yellow' | 'red' | null
  summary?: string
  className?: string
}

const STATUS_COLORS = {
  green: '#6ee7b7',
  yellow: '#fbbf24',
  red: '#fca5a5',
}

const STATUS_LABELS = {
  green: '양호',
  yellow: '주의',
  red: '위험',
}

export function ScoreCard({ score, status, summary, className }: ScoreCardProps) {
  if (score === null || status === null) {
    return (
      <GlassCard className={cn('p-4', className)}>
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">{'금융 점수'}</p>
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          {'점검을 실행하면 점수가 표시됩니다'}
        </p>
      </GlassCard>
    )
  }

  const color = STATUS_COLORS[status]
  const circumference = 2 * Math.PI * 40
  const offset = circumference * (1 - score / 100)

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">{'금융 점수'}</p>

      <div className="flex justify-center mb-3">
        <svg viewBox="0 0 100 100" className="w-24 h-24">
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="8"
          />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
          />
          <text
            x="50" y="46"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[24px] font-bold"
            style={{ fill: color }}
          >
            {score}
          </text>
          <text
            x="50" y="62"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[10px]"
            style={{ fill: color }}
          >
            {STATUS_LABELS[status]}
          </text>
        </svg>
      </div>

      {summary && (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center">{summary}</p>
      )}
    </GlassCard>
  )
}

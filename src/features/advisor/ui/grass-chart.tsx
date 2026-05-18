'use client'

import { GlassCard, cn } from '@/shared/ui'
import type { DailyScore } from '../model/advisor-store'

type GrassChartProps = {
  scores: DailyScore[]
  className?: string
}

function getColor(score: number): string {
  if (score >= 70) return '#6ee7b7'
  if (score >= 40) return '#fbbf24'
  return '#fca5a5'
}

function getOpacity(score: number): number {
  if (score === 0) return 0
  return Math.max(0.3, score / 100)
}

export function GrassChart({ scores, className }: GrassChartProps) {
  // Generate 90-day grid
  const today = new Date()
  const days: { date: string; score: number | null }[] = []
  const scoreMap = new Map(scores.map((s) => [s.date, s.score]))

  for (let i = 89; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().slice(0, 10)
    days.push({ date: dateStr, score: scoreMap.get(dateStr) ?? null })
  }

  // Arrange into 7-row columns (like GitHub)
  const weeks: typeof days[] = []
  let currentWeek: typeof days = []
  const firstDay = new Date(days[0].date).getDay()
  // Pad first week
  for (let i = 0; i < firstDay; i++) {
    currentWeek.push({ date: '', score: null })
  }
  for (const day of days) {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }
  if (currentWeek.length > 0) weeks.push(currentWeek)

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
        {'잔디밭'} <span className="text-[11px] font-normal">90{'일'}</span>
      </p>

      {scores.length === 0 ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          {'점검 기록이 없습니다'}
        </p>
      ) : (
        <div className="flex gap-[3px] overflow-x-auto">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) => (
                <div
                  key={`${wi}-${di}`}
                  className="w-[10px] h-[10px] rounded-[2px]"
                  style={{
                    background: day.score !== null
                      ? getColor(day.score)
                      : 'rgba(255,255,255,0.04)',
                    opacity: day.score !== null ? getOpacity(day.score) : 1,
                  }}
                  title={day.date ? `${day.date}: ${day.score ?? '—'}점` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3 mt-3">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm" style={{ background: '#6ee7b7' }} />
          <span className="text-[9px] text-[var(--color-txt-secondary)]">{'양호'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm" style={{ background: '#fbbf24' }} />
          <span className="text-[9px] text-[var(--color-txt-secondary)]">{'주의'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm" style={{ background: '#fca5a5' }} />
          <span className="text-[9px] text-[var(--color-txt-secondary)]">{'위험'}</span>
        </div>
      </div>
    </GlassCard>
  )
}

'use client'

import { GlassCard, cn } from '@/shared/ui'
import type { AdvisorReport } from '../model/advisor-store'

type DailyReportProps = {
  report: AdvisorReport | null
  isChecking: boolean
  onCheck?: () => void
  className?: string
}

export function DailyReport({ report, isChecking, onCheck, className }: DailyReportProps) {
  return (
    <GlassCard className={cn('p-4', className)}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)]">
          {'데일리 리포트'}
        </p>
        {onCheck && (
          <button
            type="button"
            onClick={onCheck}
            disabled={isChecking}
            className="text-[11px] font-medium text-[var(--color-accent)] hover:underline disabled:opacity-50"
          >
            {isChecking ? '점검 중...' : '점검하기'}
          </button>
        )}
      </div>

      {!report ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          {isChecking ? 'AI가 재무를 점검하고 있습니다...' : '점검을 실행하면 리포트가 표시됩니다'}
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-[13px] font-semibold text-[var(--color-txt-primary)]">
            {report.summary}
          </p>

          {report.highlights.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-[#6ee7b7] mb-1">{'잘하고 있는 점'}</p>
              {report.highlights.map((h, i) => (
                <p key={i} className="text-[12px] text-[var(--color-txt-secondary)] leading-relaxed">
                  {'•'} {h}
                </p>
              ))}
            </div>
          )}

          {report.warnings.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-[#fbbf24] mb-1">{'주의'}</p>
              {report.warnings.map((w, i) => (
                <p key={i} className="text-[12px] text-[var(--color-txt-secondary)] leading-relaxed">
                  {'•'} {w}
                </p>
              ))}
            </div>
          )}

          {report.suggestions.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-[var(--color-accent-light)] mb-1">{'제안'}</p>
              {report.suggestions.map((s, i) => (
                <p key={i} className="text-[12px] text-[var(--color-txt-secondary)] leading-relaxed">
                  {'•'} {s}
                </p>
              ))}
            </div>
          )}

          <p className="text-[10px] text-[var(--color-txt-secondary)] pt-1">
            {report.date} {'·'} {report.type === 'daily' ? '일일' : report.type === 'weekly' ? '주간' : '월간'} {'점검'}
          </p>
        </div>
      )}
    </GlassCard>
  )
}

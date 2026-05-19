'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AppShell, GlassCard } from '@/shared/ui'
import { useProfileStore, type InvestmentStyle } from '@/features/advisor'
import { DEFAULT_CATEGORIES } from '@/features/labeling'
import { formatKRW } from '@/shared/lib/format'

const STYLE_OPTIONS: { value: InvestmentStyle; label: string; desc: string }[] = [
  { value: 'conservative', label: '안정형', desc: '원금 보전 우선, 저위험 투자' },
  { value: 'balanced', label: '균형형', desc: '적절한 위험과 수익의 균형' },
  { value: 'aggressive', label: '공격형', desc: '높은 수익 추구, 위험 감수' },
]

const EXPENSE_CATEGORIES = DEFAULT_CATEGORIES.filter(
  (c) => !['salary', 'side-income', 'investment', 'other'].includes(c.id)
)

export default function ProfilePage() {
  const { profile, updateProfile, setBudget } = useProfileStore()
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <AppShell
      title={'프로필'}
      date=""
      action={
        <Link
          href="/"
          className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)]"
        >
          {'대시보드'}
        </Link>
      }
    >
      <div className="space-y-4 max-w-lg mx-auto">
        {/* Investment Style */}
        <GlassCard className="p-5">
          <h2 className="text-[14px] font-bold text-[var(--color-txt-primary)] mb-3">{'투자 스타일'}</h2>
          <div className="flex gap-2 mb-3">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateProfile({ investmentStyle: opt.value })}
                className={`flex-1 p-3 rounded-xl text-left border-[0.5px] transition-colors ${
                  profile.investmentStyle === opt.value
                    ? 'bg-[var(--color-accent)] border-transparent'
                    : 'bg-[var(--color-glass-sm-bg)] border-[var(--color-glass-sm-border)] hover:bg-[var(--color-glass-hover)]'
                }`}
              >
                <div className="text-[13px] font-semibold text-[var(--color-txt-primary)]">{opt.label}</div>
                <div className="text-[11px] text-[var(--color-txt-secondary)] mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
          <input
            type="text"
            value={profile.investmentNote}
            onChange={(e) => updateProfile({ investmentNote: e.target.value })}
            placeholder={'투자 성향 메모 (예: 배당주 위주 장기 투자)'}
            className="w-full bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] rounded-xl px-3.5 py-2.5 text-[13px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
          />
        </GlassCard>

        {/* Savings Goal */}
        <GlassCard className="p-5">
          <h2 className="text-[14px] font-bold text-[var(--color-txt-primary)] mb-3">{'월 저축 목표'}</h2>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={profile.savingsGoalMonthly || ''}
              onChange={(e) => updateProfile({ savingsGoalMonthly: Number(e.target.value) || 0 })}
              placeholder="0"
              className="flex-1 bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] rounded-xl px-3.5 py-2.5 text-[13px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
            />
            <span className="text-[13px] text-[var(--color-txt-secondary)]">{'원'}</span>
          </div>
          {profile.savingsGoalMonthly > 0 && (
            <p className="text-[11px] text-[var(--color-txt-secondary)] mt-2">
              {'목표: 월'} {formatKRW(profile.savingsGoalMonthly)}
            </p>
          )}
        </GlassCard>

        {/* Category Budgets */}
        <GlassCard className="p-5">
          <h2 className="text-[14px] font-bold text-[var(--color-txt-primary)] mb-3">{'카테고리별 월 예산'}</h2>
          <div className="space-y-2">
            {EXPENSE_CATEGORIES.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                <span className="text-[13px] w-20 shrink-0">
                  {cat.icon} {cat.label}
                </span>
                <input
                  type="number"
                  value={profile.budgets[cat.id] || ''}
                  onChange={(e) => setBudget(cat.id, Number(e.target.value) || 0)}
                  placeholder="0"
                  className="flex-1 bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] rounded-lg px-3 py-2 text-[12px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
                />
                <span className="text-[11px] text-[var(--color-txt-secondary)] w-6">{'원'}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Memo */}
        <GlassCard className="p-5">
          <h2 className="text-[14px] font-bold text-[var(--color-txt-primary)] mb-3">{'메모'}</h2>
          <textarea
            value={profile.memo}
            onChange={(e) => updateProfile({ memo: e.target.value })}
            placeholder={'재무 목표나 참고사항을 적어주세요 (예: 올해 비상금 1000만원)'}
            rows={3}
            className="w-full bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] rounded-xl px-3.5 py-2.5 text-[13px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[var(--color-accent)] resize-none"
          />
        </GlassCard>

        {/* Save */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3 rounded-xl text-[14px] font-semibold bg-[var(--color-accent)] text-white hover:opacity-90 transition-opacity"
        >
          {saved ? '저장 완료 ✓' : '저장'}
        </button>
      </div>
    </AppShell>
  )
}

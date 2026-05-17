'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  AppShell,
  GlassCard,
  SummaryCard,
  SegmentedControl,
  TransactionRow,
  type TransactionRowData,
  AmountText,
} from '@/shared/ui'

const MOCK_TRANSACTIONS: TransactionRowData[] = [
  { id: '1', name: '스타벅스 강남역점', meta: '05.17 · 삼성카드', amount: -6500, dotColor: '#22d3ee', tagCategory: 'food', tagLabel: '식비' },
  { id: '2', name: 'Netflix 정기결제', meta: '05.15 · 신한카드 · 해외', amount: -17000, dotColor: '#a78bfa', tagCategory: 'subscription', tagLabel: '구독' },
  { id: '3', name: '카카오T 택시', meta: '05.15 · 현대카드', amount: -12800, dotColor: '#60a5fa', tagCategory: 'transport', tagLabel: '교통' },
  { id: '4', name: '급여 입금', meta: '05.14 · 국민은행', amount: 3200000, dotColor: '#fbbf24', tagCategory: 'income', tagLabel: '소득' },
  { id: '5', name: '쿠팡 로켓배송', meta: '05.13 · 삼성카드', amount: -43200, dotColor: '#f472b6', tagCategory: 'shopping', tagLabel: '쇼핑' },
  { id: '6', name: '편의점 CU 서초점', meta: '05.13 · 현대카드', amount: -4800, dotColor: '#22d3ee', tagCategory: 'food', tagLabel: '식비' },
  { id: '7', name: '삼성생명 보험료', meta: '05.10 · 자동이체', amount: -89000, dotColor: '#9ca3af', tagCategory: 'insurance', tagLabel: '보험' },
]

const SEGMENTS = ['전체', '은행', '카드', '증권', '보험']

function LogoutButton() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleLogout = async () => {
    setIsLoading(true)
    try {
      await fetch('/api/auth', { method: 'DELETE' })
    } finally {
      router.push('/login')
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] disabled:opacity-50"
    >
      {isLoading ? '로그아웃 중...' : '로그아웃'}
    </button>
  )
}

export default function DashboardPage() {
  const [activeSegment, setActiveSegment] = useState(0)
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set(['1', '2', '4']))

  const toggleChecked = (id: string, checked: boolean) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const checkedTotal = MOCK_TRANSACTIONS
    .filter((t) => checkedIds.has(t.id))
    .reduce((sum, t) => sum + t.amount, 0)

  return (
    <AppShell
      title="Be Rich"
      date="2026년 5월 17일"
      action={
        <div className="flex items-center gap-2">
          <a
            href="/connect"
            className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)]"
          >
            기관 연결
          </a>
          <LogoutButton />
        </div>
      }
    >
      {/* Hero */}
      <GlassCard className="px-7 py-6 mb-3">
        <div className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
          내 자산 총액
        </div>
        <div className="text-4xl font-bold text-[var(--color-txt-primary)] tracking-[-1.5px] mb-1.5">
          ₩ 47,832,100
        </div>
        <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-txt-positive)] bg-[rgba(16,185,129,0.12)] px-2.5 py-0.5 rounded-lg border-[0.5px] border-[rgba(16,185,129,0.15)]">
          ▲ 3.2% · +₩1,480,000
        </span>
      </GlassCard>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-2.5 mb-3">
        <SummaryCard label="은행" dotColor="var(--color-domain-bank)">₩32.1M</SummaryCard>
        <SummaryCard label="증권" dotColor="var(--color-domain-securities)">
          <span className="text-[var(--color-txt-positive)]">₩12.4M</span>
        </SummaryCard>
        <SummaryCard label="보험" dotColor="var(--color-domain-insurance)">₩2.5M</SummaryCard>
        <SummaryCard label="카드" dotColor="var(--color-domain-card)">
          <span className="text-[var(--color-txt-negative)]">-₩820K</span>
        </SummaryCard>
      </div>

      {/* Segmented Control */}
      <SegmentedControl
        segments={SEGMENTS}
        activeIndex={activeSegment}
        onChange={setActiveSegment}
        className="mb-3"
      />

      {/* Transaction Table */}
      <GlassCard className="overflow-hidden">
        <div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
          <div className="w-9" />
          <div className="w-5" />
          <div className="flex-1">내역</div>
          <div className="w-28 text-right">금액</div>
          <div className="w-14 text-center">태그</div>
        </div>
        {MOCK_TRANSACTIONS.map((tx) => (
          <TransactionRow
            key={tx.id}
            data={tx}
            checked={checkedIds.has(tx.id)}
            onCheckedChange={(checked) => toggleChecked(tx.id, checked)}
          />
        ))}
      </GlassCard>

      {/* Footer */}
      <div className="flex justify-between items-center px-1 py-3.5 mt-3.5">
        <div className="flex gap-1.5 flex-wrap">
          {[
            { label: '식비', value: '₩420K' },
            { label: '교통', value: '₩85K' },
            { label: '구독', value: '₩54K' },
            { label: '쇼핑', value: '₩180K' },
          ].map((chip) => (
            <GlassCard key={chip.label} variant="sm" className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)]">
              {chip.label}{' '}
              <strong className="font-bold text-[rgba(255,255,255,0.88)]">{chip.value}</strong>
            </GlassCard>
          ))}
        </div>
        <div className="text-right">
          <div className="text-[11px] text-[var(--color-txt-secondary)] mb-0.5">체크한 항목 합계</div>
          <AmountText amount={checkedTotal} className="text-xl tracking-[-0.5px]" />
        </div>
      </div>
    </AppShell>
  )
}

'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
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
import { useConnectStore } from '@/features/connect'
import {
  useDashboardStore,
  usePeriodStore,
  useWidgetStore,
  PeriodFilter,
  SpendingChart,
  DraggableWidget,
  type UnifiedTransaction,
  type WidgetId,
} from '@/features/dashboard'
import { useLabelStore, useLabelingStore, useCategoryStore, DEFAULT_CATEGORIES, LabelEditor, ReviewBadge } from '@/features/labeling'
import { isMockMode, generateMockLabels } from '@/shared/mock'
import { formatKRW } from '@/shared/lib/format'

const SEGMENTS = ['전체', '은행', '카드', '증권', '보험']
const DOMAIN_FILTER: Record<number, string | null> = {
  0: null,
  1: 'bank',
  2: 'card',
  3: 'securities',
  4: 'insurance',
}

const CATEGORY_COLORS: Record<string, string> = {
  food: '#fdba74',
  cafe: '#a78bfa',
  transport: '#93c5fd',
  housing: '#fbbf24',
  telecom: '#6ee7b7',
  subscription: '#c4b5fd',
  medical: '#f9a8d4',
  shopping: '#f472b6',
  culture: '#fb923c',
  education: '#34d399',
  insurance: '#d1d5db',
  salary: '#6ee7b7',
  'side-income': '#86efac',
  investment: '#fbbf24',
  other: '#9ca3af',
}

function toTransactionRowData(tx: UnifiedTransaction): TransactionRowData {
  const dateStr = tx.date
    ? `${tx.date.slice(4, 6)}.${tx.date.slice(6, 8)}`
    : ''

  if (tx.domain === 'bank') {
    return {
      id: tx.id,
      name: tx.description || '거래',
      meta: `${dateStr} · ${tx.organizationName}`,
      amount: tx.amount,
      dotColor: 'var(--color-domain-bank)',
    }
  }

  return {
    id: tx.id,
    name: tx.storeName || '카드 결제',
    meta: `${dateStr} · ${tx.organizationName}${tx.cardName ? ` · ${tx.cardName}` : ''}`,
    amount: tx.amount,
    dotColor: 'var(--color-domain-card)',
  }
}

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
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set())
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)
  const [editingTxId, setEditingTxId] = useState<string | null>(null)

  const { connectedId, institutions } = useConnectStore()
  const { transactions, bankAccounts, securitiesAccounts, insuranceContracts, totalBalance, securitiesTotal, insuranceTotal, isLoading, error, fetchAll } = useDashboardStore()
  const { getDateRange } = usePeriodStore()
  const { order, moveWidget } = useWidgetStore()
  const labels = useLabelStore((s) => s.labels)
  const { getCategoryLabel } = useCategoryStore()
  const { status: labelingStatus, autoLabel } = useLabelingStore()

  const loadData = useCallback(() => {
    if (!connectedId || institutions.length === 0) return
    const orgsByType: Record<string, string[]> = {}
    for (const inst of institutions) {
      const bt = inst.businessType
      if (!orgsByType[bt]) orgsByType[bt] = []
      orgsByType[bt].push(inst.code)
    }
    fetchAll(connectedId, orgsByType)
  }, [connectedId, institutions, fetchAll])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (!isMockMode()) return
    if (connectedId) return
    const store = useConnectStore.getState()
    store.setConnectedId('mock-connected-id', { code: '0004', name: '국민은행', businessType: 'BK' })
    store.addInstitution({ code: '0306', name: '신한카드', businessType: 'CD' })
    store.addInstitution({ code: '0247', name: '삼성증권', businessType: 'ST' })
    store.addInstitution({ code: '0050', name: '삼성화재', businessType: 'IS' })
  }, [connectedId])

  useEffect(() => {
    if (!isMockMode()) return
    if (transactions.length === 0) return
    const { labels, bulkSetLabels } = useLabelStore.getState()
    if (Object.keys(labels).length > 0) return
    bulkSetLabels(generateMockLabels())
  }, [transactions.length])

  useEffect(() => {
    if (isMockMode()) return
    if (transactions.length === 0) return
    if (labelingStatus !== 'idle') return
    autoLabel(transactions)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- trigger on length change only, not reference
  }, [transactions.length, labelingStatus, autoLabel])

  const domainFilter = DOMAIN_FILTER[activeSegment]
  const dateRange = getDateRange()

  const filteredTransactions = useMemo(() => {
    const sorted = [...transactions].sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date)
      if (dateCompare !== 0) return dateCompare
      return (b.time ?? '').localeCompare(a.time ?? '')
    })

    let filtered = sorted
    if (domainFilter) {
      filtered = filtered.filter((t) => t.domain === domainFilter)
    }

    filtered = filtered.filter(
      (t) => t.date >= dateRange.start && t.date <= dateRange.end,
    )

    return filtered
  }, [transactions, domainFilter, dateRange.start, dateRange.end])

  const reviewIds = useMemo(() => {
    const ids = new Set<string>()
    for (const [id, label] of Object.entries(labels)) {
      if (label.confidence < 0.7 && label.source !== 'user') {
        ids.add(id)
      }
    }
    return ids
  }, [labels])

  const displayRows = useMemo(() =>
    filteredTransactions.map((tx) => {
      const row = toTransactionRowData(tx)
      const label = labels[tx.id]
      if (label) {
        row.tagCategory = label.category
        row.tagLabel = getCategoryLabel(label.category)
        row.reviewPending = reviewIds.has(tx.id)
      }
      return row
    }),
  [filteredTransactions, labels, getCategoryLabel, reviewIds])

  const toggleChecked = (id: string, checked: boolean) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const checkedTotal = displayRows
    .filter((t) => checkedIds.has(t.id))
    .reduce((sum, t) => sum + t.amount, 0)

  const bankTotal = bankAccounts.reduce((sum, a) => sum + a.balance, 0)
  const cardTotal = transactions
    .filter((t) => t.domain === 'card')
    .reduce((sum, t) => sum + t.amount, 0)

  const spendingData = useMemo(() => {
    const expenseCategories = DEFAULT_CATEGORIES.filter(
      (c) => !['salary', 'side-income', 'investment'].includes(c.id)
    )
    return expenseCategories
      .map((cat) => ({
        category: cat.id,
        label: cat.label,
        amount: displayRows
          .filter((t) => t.tagCategory === cat.id)
          .reduce((sum, t) => sum + Math.abs(t.amount), 0),
        color: CATEGORY_COLORS[cat.id] ?? '#999',
      }))
      .filter((d) => d.amount > 0)
  }, [displayRows])

  const hasData = institutions.length > 0

  const today = new Date()
  const dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`

  const handleDragStart = (index: number) => setDragIndex(index)
  const handleDragOver = (index: number) => setOverIndex(index)
  const handleDragEnd = () => {
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      moveWidget(dragIndex, overIndex)
    }
    setDragIndex(null)
    setOverIndex(null)
  }

  const widgetMap: Record<WidgetId, React.ReactNode> = {
    hero: (
      <GlassCard className="px-7 py-6 mb-3">
        <div className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
          내 자산 총액
        </div>
        <div className="text-4xl font-bold text-[var(--color-txt-primary)] tracking-[-1.5px] mb-1.5">
          {hasData ? formatKRW(totalBalance) : '₩ —'}
        </div>
        {isLoading && (
          <span className="text-[12px] text-[var(--color-txt-secondary)]">데이터 조회 중...</span>
        )}
        {error && (
          <span className="text-[12px] text-[var(--color-txt-negative)]">{error}</span>
        )}
        {!hasData && !isLoading && (
          <span className="text-[12px] text-[var(--color-txt-secondary)]">
            금융기관을 연결하면 자산이 표시됩니다
          </span>
        )}
      </GlassCard>
    ),
    summary: (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
        <SummaryCard label="은행" dotColor="var(--color-domain-bank)">
          {hasData ? formatKRW(bankTotal) : '—'}
        </SummaryCard>
        <SummaryCard label="증권" dotColor="var(--color-domain-securities)">
          {securitiesAccounts.length > 0 ? (
            <span className="text-[var(--color-txt-positive)]">{formatKRW(securitiesTotal)}</span>
          ) : '—'}
        </SummaryCard>
        <SummaryCard label="보험" dotColor="var(--color-domain-insurance)">
          {insuranceContracts.length > 0 ? formatKRW(insuranceTotal) : '—'}
        </SummaryCard>
        <SummaryCard label="카드" dotColor="var(--color-domain-card)">
          {hasData ? (
            <span className={cardTotal < 0 ? 'text-[var(--color-txt-negative)]' : ''}>
              {formatKRW(cardTotal)}
            </span>
          ) : '—'}
        </SummaryCard>
      </div>
    ),
    chart: (
      <SpendingChart data={spendingData} className="mb-3" />
    ),
    transactions: (
      <>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
          <SegmentedControl
            segments={SEGMENTS}
            activeIndex={activeSegment}
            onChange={setActiveSegment}
          />
          <PeriodFilter />
          <div className="flex items-center gap-2">
            <ReviewBadge />
            <button
              type="button"
              onClick={() => {
                useLabelingStore.getState().reset()
                useLabelingStore.getState().autoLabel(transactions)
              }}
              disabled={labelingStatus === 'labeling'}
              className="text-[11px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] px-2.5 py-1 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {labelingStatus === 'labeling' ? '분류 중...' : '재분류'}
            </button>
          </div>
        </div>

        <GlassCard className="overflow-hidden">
          <div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
            <div className="w-9" />
            <div className="w-5" />
            <div className="flex-1">내역</div>
            <div className="w-28 text-right">금액</div>
            <div className="w-14 text-center">라벨</div>
          </div>
          {displayRows.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[var(--color-txt-secondary)]">
              {isLoading ? '거래내역을 불러오는 중...' : '거래내역이 없습니다'}
            </div>
          ) : (
            displayRows.map((tx) => (
              <TransactionRow
                key={tx.id}
                data={tx}
                checked={checkedIds.has(tx.id)}
                onCheckedChange={(checked) => toggleChecked(tx.id, checked)}
                onTagClick={() => setEditingTxId(editingTxId === tx.id ? null : tx.id)}
                tagSlot={
                  editingTxId === tx.id ? (
                    <LabelEditor
                      transactionId={tx.id}
                      storeName={tx.name}
                      onClose={() => setEditingTxId(null)}
                    />
                  ) : undefined
                }
              />
            ))
          )}
        </GlassCard>

        {displayRows.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 px-1 py-3.5 mt-3.5">
            <div className="flex gap-1.5 flex-wrap">
              {spendingData.map((data) => (
                <GlassCard key={data.label} variant="sm" className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)]">
                  {data.label}{' '}
                  <strong className="font-bold text-[rgba(255,255,255,0.88)]">{formatKRW(data.amount)}</strong>
                </GlassCard>
              ))}
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[var(--color-txt-secondary)] mb-0.5">체크한 항목 합계</div>
              <AmountText amount={checkedTotal} className="text-xl tracking-[-0.5px]" />
            </div>
          </div>
        )}
      </>
    ),
  }

  return (
    <AppShell
      title="Be Rich"
      date={dateStr}
      action={
        <div className="flex items-center gap-2">
          <a
            href="/connect"
            className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)]"
          >
            기관 연결
          </a>
          {hasData && (
            <button
              type="button"
              onClick={loadData}
              disabled={isLoading}
              className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] disabled:opacity-50"
            >
              {isLoading ? '조회 중...' : '새로고침'}
            </button>
          )}
          <LogoutButton />
        </div>
      }
    >
      {order.map((widgetId, idx) => (
        <DraggableWidget
          key={widgetId}
          id={widgetId}
          index={idx}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          isDragging={dragIndex === idx}
          isOver={overIndex === idx}
        >
          {widgetMap[widgetId]}
        </DraggableWidget>
      ))}
    </AppShell>
  )
}

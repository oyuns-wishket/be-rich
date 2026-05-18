'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  AppShell,
  GlassCard,
  SummaryCard,
  SegmentedControl,
  TransactionRow,
  type TransactionRowData,
  AmountText,
  GlassSpinner,
} from '@/shared/ui'
import { useConnectStore } from '@/features/connect'
import {
  useDashboardStore,
  usePeriodStore,
  PeriodFilter,
  SpendingChart,
  type UnifiedTransaction,
} from '@/features/dashboard'
import {
  useLayoutStore,
  WidgetCanvas,
  WidgetShell,
  WidgetPicker,
  WidgetSettings,
  type WidgetConfig,
  type WidgetType,
} from '@/features/dashboard-builder'
import { FlowDonut } from '@/features/dashboard-builder/ui/widgets/flow-donut'
import { CategoryBar } from '@/features/dashboard-builder/ui/widgets/category-bar'
import { CashflowLine } from '@/features/dashboard-builder/ui/widgets/cashflow-line'
import { ReviewQueue } from '@/features/dashboard-builder/ui/widgets/review-queue'
import { SavingsProgress } from '@/features/dashboard-builder/ui/widgets/savings-progress'
import {
  useLabelStore,
  useLabelingStore,
  useCategoryStore,
  DEFAULT_CATEGORIES,
  LabelEditor,
  ReviewBadge,
  FeedbackSheet,
  FLOW_LABELS,
} from '@/features/labeling'
import {
  useProfileStore,
  useAdvisorStore,
  ScoreCard,
  GrassChart,
  DailyReport,
  ChatPanel,
} from '@/features/advisor'
import { isMockMode, generateMockLabels } from '@/shared/mock'
import { formatKRW } from '@/shared/lib/format'

const SEGMENTS = ['전체', '은행', '카드', '증권', '보험']
const PAGE_SIZE = 20
const DOMAIN_FILTER: Record<number, string | null> = {
  0: null,
  1: 'bank',
  2: 'card',
  3: 'securities',
  4: 'insurance',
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
    }
  }

  return {
    id: tx.id,
    name: tx.storeName || '카드 결제',
    meta: `${dateStr} · ${tx.organizationName}${tx.cardName ? ` · ${tx.cardName}` : ''}`,
    amount: tx.amount,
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
  const [showFeedbackSheet, setShowFeedbackSheet] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [showPicker, setShowPicker] = useState(false)
  const [settingsWidget, setSettingsWidget] = useState<WidgetConfig | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const { connectedId, institutions } = useConnectStore()
  const {
    transactions, bankAccounts, securitiesAccounts, insuranceContracts,
    totalBalance, securitiesTotal, insuranceTotal, isLoading, error, fetchAll,
  } = useDashboardStore()
  const { getDateRange } = usePeriodStore()
  const { widgets, addWidget, removeWidget, updateWidget, moveWidget } = useLayoutStore()
  const labels = useLabelStore((s) => s.labels)
  const { getCategoryLabel } = useCategoryStore()
  const { status: labelingStatus, autoLabel } = useLabelingStore()
  const profile = useProfileStore((s) => s.profile)
  const { scores: advisorScores, reports, isChecking, addScore, addReport, setChecking, setError: setAdvisorError, getLatestReport, getRecentScores } = useAdvisorStore()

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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- trigger on length change only
  }, [transactions.length, labelingStatus, autoLabel])

  const domainFilter = DOMAIN_FILTER[activeSegment]
  const dateRange = getDateRange()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pagination reset on filter change
    setVisibleCount(PAGE_SIZE)
  }, [activeSegment, dateRange.start, dateRange.end])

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

  const slicedRows = useMemo(() => displayRows.slice(0, visibleCount), [displayRows, visibleCount])
  const hasMore = visibleCount < displayRows.length

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, displayRows.length))
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [displayRows.length])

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
      }))
      .filter((d) => d.amount > 0)
  }, [displayRows])

  const flowData = useMemo(() => {
    const expenseFlows = ['fixed-expense', 'variable-expense', 'irregular-expense'] as const
    return expenseFlows.map((flow) => ({
      flow,
      label: FLOW_LABELS[flow],
      amount: Object.entries(labels)
        .filter(([, l]) => l.flow === flow)
        .reduce((sum, [id]) => {
          const tx = transactions.find((t) => t.id === id)
          return sum + (tx ? Math.abs(tx.amount) : 0)
        }, 0),
    })).filter((d) => d.amount > 0)
  }, [labels, transactions])

  const cashflowData = useMemo(() => {
    const months: Record<string, { income: number; expense: number }> = {}
    for (const tx of transactions) {
      const key = tx.date.slice(0, 6)
      if (!months[key]) months[key] = { income: 0, expense: 0 }
      if (tx.amount > 0) months[key].income += tx.amount
      else months[key].expense += Math.abs(tx.amount)
    }
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([key, data]) => ({
        month: `${parseInt(key.slice(4))}월`,
        ...data,
      }))
  }, [transactions])

  const reviewItems = useMemo(() => {
    return Array.from(reviewIds).map((id) => {
      const tx = transactions.find((t) => t.id === id)
      const label = labels[id]
      return {
        id,
        name: tx?.domain === 'card' ? (tx.storeName || '카드 결제') : (tx?.description || '거래'),
        amount: tx?.amount ?? 0,
        category: label ? getCategoryLabel(label.category) : '미분류',
        confidence: label?.confidence ?? 0,
      }
    }).filter((item) => item.name)
  }, [reviewIds, transactions, labels, getCategoryLabel])

  const hasData = institutions.length > 0

  const today = new Date()
  const dateStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`

  const cashflowSummary = useMemo(() => ({
    bankTotal,
    cardTotal,
    securitiesTotal,
    insuranceTotal,
    totalBalance,
    spendingByCategory: spendingData,
    flowBreakdown: flowData,
  }), [bankTotal, cardTotal, securitiesTotal, insuranceTotal, totalBalance, spendingData, flowData])

  const latestReport = getLatestReport()
  const recentScores = getRecentScores(90)

  const handleAdvisorCheck = async () => {
    setChecking(true)
    setAdvisorError(null)
    try {
      const todayTxs = transactions
        .filter((t) => t.date === new Date().toISOString().slice(0, 10).replace(/-/g, ''))
        .map((t) => ({ id: t.id, amount: t.amount, description: t.domain === 'card' ? t.storeName : t.description }))

      const res = await fetch('/api/ai/advisor/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          cashflowSummary,
          todayTransactions: todayTxs,
          type: 'daily',
        }),
      })

      if (!res.ok) throw new Error('점검 요청 실패')

      const data = await res.json()
      const report = data.report
      const dateStr2 = data.date

      addScore({ date: dateStr2, score: report.score, status: report.status })
      addReport({ ...report, date: dateStr2, type: 'daily' })
    } catch (e) {
      setAdvisorError(e instanceof Error ? e.message : '점검 실패')
    } finally {
      setChecking(false)
    }
  }

  const savingsIncome = useMemo(() => {
    return transactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0)
  }, [transactions])

  const savingsExpense = useMemo(() => {
    return transactions
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  }, [transactions])

  const handleDragStart = (index: number) => setDragIndex(index)
  const handleDragOver = (index: number) => setOverIndex(index)
  const handleDragEnd = () => {
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      moveWidget(dragIndex, overIndex)
    }
    setDragIndex(null)
    setOverIndex(null)
  }

  function renderWidget(widget: WidgetConfig) {
    switch (widget.type) {
      case 'hero':
        return (
          <GlassCard className="px-7 py-6">
            <div className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
              내 자산 총액
            </div>
            <div
              className="text-4xl font-bold tracking-[-1.5px] mb-1.5"
              style={hasData ? {
                background: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 40%, #e2e8f0 70%, #f8fafc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              } : { color: 'var(--color-txt-primary)' }}
            >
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
        )

      case 'domain-summary':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <SummaryCard label="은행">
              {hasData ? formatKRW(bankTotal) : '—'}
            </SummaryCard>
            <SummaryCard label="증권">
              {securitiesAccounts.length > 0 ? (
                <AmountText amount={securitiesTotal} className="text-base" />
              ) : '—'}
            </SummaryCard>
            <SummaryCard label="보험">
              {insuranceContracts.length > 0 ? formatKRW(insuranceTotal) : '—'}
            </SummaryCard>
            <SummaryCard label="카드">
              {hasData ? (
                <AmountText amount={cardTotal} className="text-base" />
              ) : '—'}
            </SummaryCard>
          </div>
        )

      case 'flow-donut':
        return <FlowDonut data={flowData} />

      case 'category-bar':
        return <CategoryBar data={spendingData} />

      case 'cashflow-line':
        return <CashflowLine data={cashflowData} />

      case 'review-queue':
        return (
          <ReviewQueue
            items={reviewItems}
            onReview={(id) => setEditingTxId(editingTxId === id ? null : id)}
          />
        )

      case 'savings-progress':
        return (
          <SavingsProgress
            goal={profile.savingsGoalMonthly}
            current={Math.max(0, savingsIncome - savingsExpense)}
          />
        )

      case 'score':
        return (
          <ScoreCard
            score={latestReport?.score ?? null}
            status={latestReport?.status ?? null}
            summary={latestReport?.summary}
          />
        )

      case 'grass':
        return <GrassChart scores={recentScores} />

      case 'daily-report':
        return (
          <DailyReport
            report={latestReport}
            isChecking={isChecking}
            onCheck={handleAdvisorCheck}
          />
        )

      case 'ai-chat':
        return (
          <ChatPanel cashflowSummary={cashflowSummary} />
        )

      case 'transactions':
        return (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
              <SegmentedControl
                segments={SEGMENTS}
                activeIndex={activeSegment}
                onChange={setActiveSegment}
              />
              <PeriodFilter />
              <ReviewBadge />
            </div>

            <GlassCard className="overflow-hidden">
              <div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
                <div className="w-9" />
                <div className="w-5" />
                <div className="flex-1">내역</div>
                <div className="w-[200px] flex shrink-0">
                  <div className="w-28 text-right">금액</div>
                  <div className="flex-1 text-center">라벨</div>
                </div>
              </div>
              {displayRows.length === 0 ? (
                <div className="px-5 py-8 text-center text-[13px] text-[var(--color-txt-secondary)]">
                  {isLoading ? '거래내역을 불러오는 중...' : '거래내역이 없습니다'}
                </div>
              ) : (
                slicedRows.map((tx) => (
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
                          onCorrected={() => setShowFeedbackSheet(true)}
                        />
                      ) : undefined
                    }
                  />
                ))
              )}
              {hasMore && (
                <div ref={sentinelRef}>
                  <GlassSpinner label="더 불러오는 중..." />
                </div>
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
        )

      default:
        return null
    }
  }

  const existingTypes = widgets.map((w) => w.type)

  return (
    <AppShell
      title="Be Rich"
      date={dateStr}
      action={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)]"
          >
            ＋ 위젯
          </button>
          <a
            href="/profile"
            className="text-[12px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] transition-colors px-3 py-1.5 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)]"
          >
            프로필
          </a>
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
      <WidgetCanvas>
        {widgets.map((widget, idx) => (
          <WidgetShell
            key={widget.id}
            id={widget.id}
            width={widget.width}
            index={idx}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            isDragging={dragIndex === idx}
            isOver={overIndex === idx}
            onSettings={() => setSettingsWidget(widget)}
            onRemove={() => removeWidget(widget.id)}
          >
            {renderWidget(widget)}
          </WidgetShell>
        ))}
      </WidgetCanvas>

      {widgets.length === 0 && (
        <div className="text-center py-16">
          <p className="text-[14px] text-[var(--color-txt-secondary)] mb-3">위젯이 없습니다</p>
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="text-[13px] font-medium text-[var(--color-accent)] hover:underline"
          >
            ＋ 위젯 추가하기
          </button>
        </div>
      )}

      <WidgetPicker
        visible={showPicker}
        existingTypes={existingTypes}
        onAdd={addWidget}
        onClose={() => setShowPicker(false)}
      />

      {settingsWidget && (
        <WidgetSettings
          widget={settingsWidget}
          onUpdate={(updates) => updateWidget(settingsWidget.id, updates)}
          onRemove={() => removeWidget(settingsWidget.id)}
          onClose={() => setSettingsWidget(null)}
        />
      )}

      <FeedbackSheet
        visible={showFeedbackSheet}
        loading={labelingStatus === 'labeling'}
        onApply={() => {
          useLabelingStore.getState().reset()
          useLabelingStore.getState().autoLabel(transactions)
          setShowFeedbackSheet(false)
        }}
        onDismiss={() => setShowFeedbackSheet(false)}
      />
    </AppShell>
  )
}

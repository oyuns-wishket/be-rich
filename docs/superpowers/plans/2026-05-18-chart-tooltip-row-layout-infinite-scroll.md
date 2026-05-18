# 차트 툴팁 + 행 레이아웃 + 무한스크롤 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** (1) 카테고리 차트 hover 글라스 툴팁, (2) 거래내역 행 금액 밀림 수정 (2+3 방식: 고정 컨테이너 + 유동 라벨 + 긴 텍스트 hover 툴팁), (3) 거래내역 무한스크롤 (20개씩), (4) 글라스 로딩 스피너

**Architecture:** 금액+라벨을 고정 너비 서브컨테이너(`w-[200px]`)로 묶어 금액 위치 고정. 라벨은 남은 공간 내 자연스럽게 늘어나되 overflow 시 truncate + hover 툴팁. 무한스크롤은 클라이언트 사이드 — 이미 로드된 `filteredTransactions`를 `visibleCount` state로 슬라이싱 + IntersectionObserver 센티널.

**Tech Stack:** React 19, Tailwind CSS v4, Zustand, IntersectionObserver API, 기존 디자인 토큰

---

## 파일 구조

| 변경 유형 | 파일 | 역할 |
|-----------|------|------|
| Modify | `src/features/dashboard/ui/spending-chart.tsx` | hover 글라스 툴팁 |
| Modify | `src/shared/ui/transaction-row.tsx` | 금액·라벨 고정 컨테이너 + 라벨 hover 툴팁 |
| Create | `src/shared/ui/glass-spinner.tsx` | 글라스 로딩 스피너 컴포넌트 |
| Modify | `src/shared/ui/index.ts` | GlassSpinner export 추가 |
| Modify | `src/app/page.tsx` | 무한스크롤 로직 + 헤더 너비 일치 + 스피너 사용 |
| Create | `src/shared/ui/__tests__/glass-spinner.test.tsx` | 스피너 테스트 |

---

### Task 1: SpendingChart — 글라스 툴팁

**Files:**
- Modify: `src/features/dashboard/ui/spending-chart.tsx`

- [ ] **Step 1: 전체 합계 계산 + 행에 group/relative 추가 + 글라스 툴팁 마크업**

`spending-chart.tsx` 전체를 다음과 같이 수정한다:

```tsx
'use client'

import { GlassCard, cn } from '@/shared/ui'
import { formatKRW } from '@/shared/lib/format'

type SpendingItem = {
  category: string
  label: string
  amount: number
}

type SpendingChartProps = {
  data: SpendingItem[]
  className?: string
}

export function SpendingChart({ data, className }: SpendingChartProps) {
  const sorted = [...data]
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const max = sorted[0]?.amount ?? 0
  const total = sorted.reduce((sum, item) => sum + item.amount, 0)

  return (
    <GlassCard className={cn('p-4', className)}>
      <p className="text-[13px] font-medium text-[var(--color-txt-secondary)] mb-3">
        카테고리별 지출
      </p>

      {sorted.length === 0 ? (
        <p className="text-[12px] text-[var(--color-txt-secondary)] text-center py-4">
          태그된 거래가 없습니다
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {sorted.map((item, idx) => {
            const widthPct = max > 0 ? (item.amount / max) * 100 : 0
            const opacity = Math.max(0.15, 1 - idx * 0.12)
            const pct = total > 0 ? ((item.amount / total) * 100).toFixed(1) : '0.0'
            return (
              <div
                key={item.category}
                className="flex items-center gap-2 group relative cursor-default hover:bg-[var(--color-row-hover)] rounded-lg transition-colors duration-150 -mx-1 px-1"
              >
                <div className="flex items-center gap-1.5 w-10 shrink-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: '#818cf8', opacity }}
                  />
                  <span className="text-[11px] text-[var(--color-txt-secondary)] truncate">
                    {item.label}
                  </span>
                </div>

                <div className="flex-1 h-2.5 rounded-full bg-[var(--color-glass-sm-bg)] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{
                      width: `${widthPct}%`,
                      background: 'linear-gradient(90deg, #818cf8, #a5b4fc)',
                      opacity,
                    }}
                  />
                </div>

                <span className="text-[11px] font-bold text-[var(--color-txt-primary)] w-14 text-right shrink-0">
                  {formatKRW(item.amount)}
                </span>

                <div className="absolute left-10 bottom-full mb-1.5 z-50 pointer-events-none opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
                  <div className="rounded-[12px] bg-[var(--color-glass-bg)] backdrop-blur-[40px] backdrop-saturate-[1.8] border-[0.5px] border-[var(--color-glass-border)] shadow-[inset_0_0.5px_0_var(--color-glass-highlight),0_4px_12px_rgba(0,0,0,0.3)] px-3 py-2 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: '#818cf8', opacity }}
                      />
                      <span className="text-[12px] font-semibold text-[var(--color-txt-primary)]">
                        {item.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13px] font-bold text-[var(--color-txt-primary)]">
                        {formatKRW(item.amount)}
                      </span>
                      <span className="text-[11px] text-[var(--color-txt-secondary)]">
                        {pct}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </GlassCard>
  )
}
```

- [ ] **Step 2: 빌드 확인**

Run: `cd /Users/manager/be-rich && npm run build`
Expected: 성공

- [ ] **Step 3: 브라우저에서 "문..." 행 hover → 툴팁 확인**

- [ ] **Step 4: 커밋**

```bash
git add src/features/dashboard/ui/spending-chart.tsx
git commit -m "feat(dashboard): add glass tooltip on spending chart hover"
```

---

### Task 2: TransactionRow — 금액 고정 + 라벨 유동 (2+3 방식)

**Files:**
- Modify: `src/shared/ui/transaction-row.tsx`
- Modify: `src/app/page.tsx:300-306`

**핵심 전략:**
금액(`w-28`=112px) + 라벨(남은 88px)을 고정 너비 `w-[200px]` 서브컨테이너로 묶는다.
- 금액: 컨테이너 시작점에 항상 같은 위치 (`shrink-0 w-28 text-right`)
- 라벨: `flex-1 min-w-0`으로 나머지 공간 사용, 내용에 따라 자연스럽게 크기 결정
- overflow 시 `truncate` + hover 글라스 툴팁으로 전체 이름 표시
- `name` 영역(flex-1)이 나머지 행 공간을 흡수하므로, 서브컨테이너가 고정 너비인 이상 금액 위치는 절대 밀리지 않음

- [ ] **Step 1: transaction-row.tsx 수정**

`src/shared/ui/transaction-row.tsx` 전체를 다음으로 교체:

```tsx
'use client'

import { useRef, useState, useEffect } from 'react'
import { GlassCheckbox } from './glass-checkbox'
import { AmountText } from './amount-text'
import { cn } from './cn'

export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  tagCategory?: string
  tagLabel?: string
  reviewPending?: boolean
}

type TransactionRowProps = {
  data: TransactionRowData
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onTagClick?: () => void
  tagSlot?: React.ReactNode
  className?: string
}

function TagWithTooltip({ label, reviewPending, onClick }: { label?: string; reviewPending?: boolean; onClick?: () => void }) {
  const textRef = useRef<HTMLSpanElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)

  useEffect(() => {
    const el = textRef.current
    if (el) setIsTruncated(el.scrollWidth > el.clientWidth)
  }, [label])

  const tagClasses = cn(
    'block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border-[0.5px] text-[rgba(255,255,255,0.85)] truncate max-w-full',
    reviewPending
      ? 'bg-[rgba(251,191,36,0.12)] border-[rgba(251,191,36,0.3)]'
      : 'bg-[var(--color-tag-bg)] border-[var(--color-tag-border)]',
  )

  const inner = label ? (
    <span ref={textRef} className={tagClasses}>
      {label}
    </span>
  ) : (
    <span className="text-[11px] text-[var(--color-txt-secondary)] px-2 py-0.5 rounded-full border-[0.5px] border-dashed border-[rgba(255,255,255,0.15)] whitespace-nowrap">
      + 라벨
    </span>
  )

  const tooltip = isTruncated && label ? (
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 pointer-events-none opacity-0 group-hover/tag:opacity-100 translate-y-1 group-hover/tag:translate-y-0 transition-all duration-200">
      <div className="rounded-[10px] bg-[var(--color-glass-bg)] backdrop-blur-[40px] backdrop-saturate-[1.8] border-[0.5px] border-[var(--color-glass-border)] shadow-[inset_0_0.5px_0_var(--color-glass-highlight),0_4px_12px_rgba(0,0,0,0.3)] px-2.5 py-1.5 whitespace-nowrap">
        <span className="text-[11px] font-semibold text-[var(--color-txt-primary)]">{label}</span>
      </div>
    </div>
  ) : null

  if (onClick) {
    return (
      <div className="group/tag relative min-w-0">
        <button
          type="button"
          onClick={onClick}
          className="cursor-pointer hover:opacity-80 transition-opacity max-w-full"
        >
          {inner}
        </button>
        {tooltip}
      </div>
    )
  }

  return label ? (
    <div className="group/tag relative min-w-0">
      {inner}
      {tooltip}
    </div>
  ) : null
}

export function TransactionRow({ data, checked, onCheckedChange, onTagClick, tagSlot, className }: TransactionRowProps) {
  return (
    <div
      className={cn(
        'flex items-center min-w-0 px-5 py-3.5',
        'border-b-[0.5px] border-[var(--color-divider)]',
        'transition-colors duration-150',
        'hover:bg-[var(--color-row-hover)]',
        'last:border-b-0',
        className,
      )}
    >
      <GlassCheckbox checked={checked} onChange={onCheckedChange} className="mr-3.5" />
      <span
        className="w-2 h-2 rounded-full mr-3 flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, var(--color-metallic-from), var(--color-metallic-to))' }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-[var(--color-txt-primary)] truncate">{data.name}</div>
        <div className="text-[11px] text-[var(--color-txt-secondary)]">{data.meta}</div>
      </div>
      <div className="shrink-0 flex items-center w-[200px]">
        <AmountText amount={data.amount} className="w-28 text-right shrink-0 text-sm" />
        <div className="relative flex-1 min-w-0 flex justify-center">
          <TagWithTooltip
            label={data.tagCategory && data.tagLabel ? data.tagLabel : undefined}
            reviewPending={data.reviewPending}
            onClick={onTagClick}
          />
          {tagSlot}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: page.tsx 헤더 너비 일치**

`src/app/page.tsx`에서 헤더 부분을 수정:

현재 (라인 300-306):
```tsx
<div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
  <div className="w-9" />
  <div className="w-5" />
  <div className="flex-1">내역</div>
  <div className="w-28 text-right">금액</div>
  <div className="w-14 text-center">라벨</div>
</div>
```

변경:
```tsx
<div className="flex items-center px-5 py-3 border-b-[0.5px] border-[var(--color-divider-strong)] text-[11px] font-medium text-[var(--color-txt-secondary)]">
  <div className="w-9" />
  <div className="w-5" />
  <div className="flex-1">내역</div>
  <div className="w-[200px] flex shrink-0">
    <div className="w-28 text-right">금액</div>
    <div className="flex-1 text-center">라벨</div>
  </div>
</div>
```

- [ ] **Step 3: 빌드 확인**

Run: `cd /Users/manager/be-rich && npm run build`
Expected: 성공

- [ ] **Step 4: 브라우저 검증**

확인 사항:
- "문화/여가"와 "식비" 라벨 행의 금액 위치가 동일한지 확인
- "문화/여가" 라벨이 잘리지 않고 자연스럽게 표시되는지 확인
- "+ 라벨" 행도 금액 위치 동일한지 확인
- 매우 긴 라벨(커스텀)이 truncate되고 hover 시 툴팁 나오는지 확인

- [ ] **Step 5: 커밋**

```bash
git add src/shared/ui/transaction-row.tsx src/app/page.tsx
git commit -m "fix(ui): fix transaction row amount alignment with fixed-width container and label tooltip"
```

---

### Task 3: GlassSpinner — 디자인 시스템 로딩 스피너

**Files:**
- Create: `src/shared/ui/glass-spinner.tsx`
- Create: `src/shared/ui/__tests__/glass-spinner.test.tsx`
- Modify: `src/shared/ui/index.ts`

기존 `loading.tsx`의 bouncing dots 패턴을 따르되, 인라인 사용 가능한 컴팩트 버전으로 만든다.

- [ ] **Step 1: 스피너 테스트 작성**

`src/shared/ui/__tests__/glass-spinner.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GlassSpinner } from '../glass-spinner'

describe('GlassSpinner', () => {
  it('renders with accessible label', () => {
    render(<GlassSpinner />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('renders 3 dots', () => {
    const { container } = render(<GlassSpinner />)
    const dots = container.querySelectorAll('[class*="animate-bounce"]')
    expect(dots).toHaveLength(3)
  })

  it('applies custom className', () => {
    const { container } = render(<GlassSpinner className="mt-4" />)
    expect(container.firstChild).toHaveClass('mt-4')
  })

  it('renders with label text when provided', () => {
    render(<GlassSpinner label="불러오는 중..." />)
    expect(screen.getByText('불러오는 중...')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `cd /Users/manager/be-rich && npx vitest run src/shared/ui/__tests__/glass-spinner.test.tsx`
Expected: FAIL (모듈 없음)

- [ ] **Step 3: GlassSpinner 구현**

`src/shared/ui/glass-spinner.tsx`:

```tsx
import { cn } from './cn'

type GlassSpinnerProps = {
  label?: string
  className?: string
}

const DOT_DELAYS = ['0ms', '150ms', '300ms'] as const

export function GlassSpinner({ label, className }: GlassSpinnerProps) {
  return (
    <div role="status" className={cn('flex flex-col items-center gap-2 py-4', className)}>
      <div className="flex items-center gap-1.5">
        {DOT_DELAYS.map((delay) => (
          <span
            key={delay}
            className="w-1.5 h-1.5 rounded-full animate-bounce"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-light))',
              animationDelay: delay,
              animationDuration: '900ms',
            }}
          />
        ))}
      </div>
      {label && (
        <p className="text-[11px] text-[var(--color-txt-secondary)]">{label}</p>
      )}
    </div>
  )
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `cd /Users/manager/be-rich && npx vitest run src/shared/ui/__tests__/glass-spinner.test.tsx`
Expected: PASS 4/4

- [ ] **Step 5: index.ts에 export 추가**

`src/shared/ui/index.ts`에 추가:
```tsx
export { GlassSpinner } from './glass-spinner'
```

- [ ] **Step 6: 커밋**

```bash
git add src/shared/ui/glass-spinner.tsx src/shared/ui/__tests__/glass-spinner.test.tsx src/shared/ui/index.ts
git commit -m "feat(ui): add GlassSpinner component"
```

---

### Task 4: 거래내역 무한스크롤 (20개씩)

**Files:**
- Modify: `src/app/page.tsx`

데이터는 이미 Zustand 스토어에 전부 로드되어 있다. `filteredTransactions`를 `visibleCount` state로 슬라이싱하고, IntersectionObserver 센티널로 추가 로드한다.

- [ ] **Step 1: 무한스크롤 상태 + 센티널 로직 추가**

`src/app/page.tsx` DashboardPage 컴포넌트 내부에 다음을 추가:

import 추가:
```tsx
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
// GlassSpinner 추가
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
```

컴포넌트 내부 state:
```tsx
const PAGE_SIZE = 20
const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
const sentinelRef = useRef<HTMLDivElement>(null)
```

필터 변경 시 visibleCount 리셋 (기존 `activeSegment`, `dateRange` 변경 시):
```tsx
useEffect(() => {
  setVisibleCount(PAGE_SIZE)
}, [activeSegment, dateRange.start, dateRange.end])
```

displayRows를 sliced로 분리:
```tsx
const slicedRows = useMemo(() => displayRows.slice(0, visibleCount), [displayRows, visibleCount])
const hasMore = visibleCount < displayRows.length
```

IntersectionObserver:
```tsx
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
```

- [ ] **Step 2: 렌더링에 slicedRows + 센티널 + 스피너 적용**

transactions 위젯 내에서 `displayRows.map(...)` → `slicedRows.map(...)` 으로 변경.

리스트 하단에 센티널 + 스피너 추가:

현재 (displayRows.map 끝나는 부분):
```tsx
displayRows.map((tx) => (
  <TransactionRow ... />
))
```

변경:
```tsx
slicedRows.map((tx) => (
  <TransactionRow ... />
))
```

GlassCard 닫는 태그 직전에 센티널 추가:
```tsx
{hasMore && (
  <div ref={sentinelRef}>
    <GlassSpinner label="더 불러오는 중..." />
  </div>
)}
```

건수 표시 (선택사항, 리스트 아래 요약 영역에):
`{displayRows.length}건 중 {slicedRows.length}건 표시`

- [ ] **Step 3: 빌드 확인**

Run: `cd /Users/manager/be-rich && npm run build`
Expected: 성공

- [ ] **Step 4: 브라우저 검증**

확인 사항:
- 초기 로드 시 최대 20건만 표시
- 스크롤 하단 도달 시 다음 20건 자동 로드
- GlassSpinner가 하단에 표시되고, 전부 로드 시 사라짐
- 세그먼트(전체/은행/카드...) 전환 시 다시 20건부터 시작
- 기간 필터 변경 시 다시 20건부터 시작
- 데이터 20건 미만일 때 스피너 미표시

- [ ] **Step 5: 커밋**

```bash
git add src/app/page.tsx
git commit -m "feat(dashboard): add infinite scroll with 20-item pagination"
```

---

### Task 5: 통합 검증

- [ ] **Step 1: 전체 테스트**

Run: `cd /Users/manager/be-rich && npm run test`
Expected: 모든 테스트 통과

- [ ] **Step 2: 린트**

Run: `cd /Users/manager/be-rich && npm run lint:fix`
Expected: 에러 없음

- [ ] **Step 3: 프로덕션 빌드**

Run: `cd /Users/manager/be-rich && npm run build`
Expected: 성공

- [ ] **Step 4: 최종 브라우저 검증**

전체 흐름 확인:
1. 카테고리 차트 hover → 글라스 툴팁 (카테고리명 + 금액 + 비율%)
2. 거래내역 금액 위치 → 라벨 길이 무관하게 정렬
3. 긴 라벨 → truncate + hover 툴팁
4. 스크롤 → 20건씩 무한 로드 + 글라스 스피너
5. 필터/세그먼트 전환 → 스크롤 리셋

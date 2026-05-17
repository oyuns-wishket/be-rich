# Sub-1: Mock Data + Multi-label System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-tag system with a 3-axis label model (flow/category/tags), add a category configuration store, migrate v1 tags, and provide 3 months of deterministic mock financial data with pre-assigned labels.

**Architecture:** New `features/labeling` slice owns label types, label-store, category-store, and migration logic. `shared/mock` provides deterministic mock data in Codef response format plus pre-assigned labels. Route handlers check `NEXT_PUBLIC_USE_MOCK` env var and return mock data instead of calling Codef. Dashboard page switches from tag-store to label-store.

**Tech Stack:** Zustand 5 (persist middleware), Vitest, Next.js 16 Route Handlers, Zod 4

---

## File Structure

### New files

| File | Responsibility |
|------|---------------|
| `src/features/labeling/model/types.ts` | FlowType, TransactionLabel, CategoryConfig type definitions |
| `src/features/labeling/model/category-store.ts` | Zustand store for default + custom categories |
| `src/features/labeling/model/__tests__/category-store.test.ts` | Tests for category store |
| `src/features/labeling/model/label-store.ts` | Zustand store for 3-axis labels per transaction |
| `src/features/labeling/model/__tests__/label-store.test.ts` | Tests for label store |
| `src/features/labeling/model/migration.ts` | v1 TagEntry → v2 TransactionLabel migration |
| `src/features/labeling/model/__tests__/migration.test.ts` | Tests for migration |
| `src/features/labeling/index.ts` | Barrel export |
| `src/shared/mock/bank.ts` | Mock bank accounts + transactions (Codef format) |
| `src/shared/mock/card.ts` | Mock card approvals (Codef format) |
| `src/shared/mock/securities.ts` | Mock securities account (Codef format) |
| `src/shared/mock/insurance.ts` | Mock insurance contracts (Codef format) |
| `src/shared/mock/labels.ts` | Pre-assigned labels for all mock transactions |
| `src/shared/mock/index.ts` | Barrel export + `isMockMode()` helper |
| `src/shared/mock/__tests__/mock-data.test.ts` | Tests for mock data consistency |

### Modified files

| File | Change |
|------|--------|
| `src/app/api/codef/bank/route.ts` | Add mock mode early return |
| `src/app/api/codef/card/route.ts` | Add mock mode early return |
| `src/app/api/codef/securities/route.ts` | Add mock mode early return |
| `src/app/api/codef/insurance/route.ts` | Add mock mode early return |
| `src/app/page.tsx` | Replace tag-store with label-store, add mock label init |
| `src/shared/ui/transaction-row.tsx` | Update tag display to support label categories |
| `src/features/dashboard/model/dashboard-store.ts` | Add mock connection init |

---

### Task 1: Label Types

**Files:**
- Create: `src/features/labeling/model/types.ts`

- [ ] **Step 1: Create the label type definitions**

```typescript
// src/features/labeling/model/types.ts

export type FlowType =
  | 'fixed-expense'
  | 'variable-expense'
  | 'irregular-expense'
  | 'regular-income'
  | 'irregular-income'

export const FLOW_LABELS: Record<FlowType, string> = {
  'fixed-expense': '고정비',
  'variable-expense': '변동비',
  'irregular-expense': '비정기지출',
  'regular-income': '정기수입',
  'irregular-income': '비정기수입',
}

export type TransactionLabel = {
  flow: FlowType
  category: string
  tags: string[]
  confidence: number
  source: 'ai' | 'user' | 'mixed'
}

export type CategoryConfig = {
  id: string
  label: string
  icon?: string
  isDefault: boolean
}

export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  { id: 'food', label: '식비', icon: '🍚', isDefault: true },
  { id: 'cafe', label: '카페', icon: '☕', isDefault: true },
  { id: 'transport', label: '교통', icon: '🚇', isDefault: true },
  { id: 'housing', label: '주거', icon: '🏠', isDefault: true },
  { id: 'telecom', label: '통신', icon: '📱', isDefault: true },
  { id: 'subscription', label: '구독', icon: '📺', isDefault: true },
  { id: 'medical', label: '의료', icon: '🏥', isDefault: true },
  { id: 'shopping', label: '쇼핑', icon: '🛍️', isDefault: true },
  { id: 'culture', label: '문화/여가', icon: '🎬', isDefault: true },
  { id: 'education', label: '교육', icon: '📚', isDefault: true },
  { id: 'insurance', label: '보험', icon: '🛡️', isDefault: true },
  { id: 'salary', label: '급여', icon: '💰', isDefault: true },
  { id: 'side-income', label: '부수입', icon: '💵', isDefault: true },
  { id: 'investment', label: '투자', icon: '📈', isDefault: true },
  { id: 'other', label: '기타', icon: '📋', isDefault: true },
]
```

- [ ] **Step 2: Commit**

```bash
git add src/features/labeling/model/types.ts
git commit -m "feat(labeling): add 3-axis label type definitions"
```

---

### Task 2: Category Store

**Files:**
- Create: `src/features/labeling/model/__tests__/category-store.test.ts`
- Create: `src/features/labeling/model/category-store.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// src/features/labeling/model/__tests__/category-store.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { useCategoryStore } from '../category-store'
import { DEFAULT_CATEGORIES } from '../types'

beforeEach(() => {
  useCategoryStore.setState({ categories: DEFAULT_CATEGORIES })
  localStorage.clear()
})

describe('useCategoryStore', () => {
  it('initializes with 15 default categories', () => {
    const { categories } = useCategoryStore.getState()
    expect(categories).toHaveLength(15)
    expect(categories.every((c) => c.isDefault)).toBe(true)
  })

  it('addCategory appends a custom category', () => {
    useCategoryStore.getState().addCategory({ id: 'pet', label: '반려동물', icon: '🐶' })
    const { categories } = useCategoryStore.getState()
    const pet = categories.find((c) => c.id === 'pet')
    expect(pet).toEqual({ id: 'pet', label: '반려동물', icon: '🐶', isDefault: false })
  })

  it('addCategory rejects duplicate id', () => {
    useCategoryStore.getState().addCategory({ id: 'food', label: '중복', icon: '❌' })
    const { categories } = useCategoryStore.getState()
    expect(categories.filter((c) => c.id === 'food')).toHaveLength(1)
    expect(categories.find((c) => c.id === 'food')?.label).toBe('식비')
  })

  it('removeCategory removes a custom category', () => {
    useCategoryStore.getState().addCategory({ id: 'pet', label: '반려동물' })
    useCategoryStore.getState().removeCategory('pet')
    expect(useCategoryStore.getState().categories.find((c) => c.id === 'pet')).toBeUndefined()
  })

  it('removeCategory does not remove default categories', () => {
    useCategoryStore.getState().removeCategory('food')
    expect(useCategoryStore.getState().categories.find((c) => c.id === 'food')).toBeDefined()
  })

  it('getCategoryLabel returns label for known id', () => {
    expect(useCategoryStore.getState().getCategoryLabel('food')).toBe('식비')
  })

  it('getCategoryLabel returns id for unknown category', () => {
    expect(useCategoryStore.getState().getCategoryLabel('unknown')).toBe('unknown')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/features/labeling/model/__tests__/category-store.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement category store**

```typescript
// src/features/labeling/model/category-store.ts

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_CATEGORIES, type CategoryConfig } from './types'

type CategoryState = {
  categories: CategoryConfig[]
  addCategory: (config: { id: string; label: string; icon?: string }) => void
  removeCategory: (id: string) => void
  getCategoryLabel: (id: string) => string
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,
      addCategory: ({ id, label, icon }) =>
        set((state) => {
          if (state.categories.some((c) => c.id === id)) return state
          return {
            categories: [...state.categories, { id, label, icon, isDefault: false }],
          }
        }),
      removeCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => !(c.id === id && !c.isDefault)),
        })),
      getCategoryLabel: (id) => {
        const cat = get().categories.find((c) => c.id === id)
        return cat?.label ?? id
      },
    }),
    { name: 'be-rich-categories' }
  )
)
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/features/labeling/model/__tests__/category-store.test.ts`
Expected: 7 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/labeling/model/category-store.ts src/features/labeling/model/__tests__/category-store.test.ts
git commit -m "feat(labeling): add category store with defaults and custom support"
```

---

### Task 3: Label Store

**Files:**
- Create: `src/features/labeling/model/__tests__/label-store.test.ts`
- Create: `src/features/labeling/model/label-store.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// src/features/labeling/model/__tests__/label-store.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { useLabelStore } from '../label-store'
import type { TransactionLabel } from '../types'

const LABEL_A: TransactionLabel = {
  flow: 'variable-expense',
  category: 'food',
  tags: ['점심'],
  confidence: 0.92,
  source: 'ai',
}

const LABEL_B: TransactionLabel = {
  flow: 'fixed-expense',
  category: 'subscription',
  tags: ['넷플릭스'],
  confidence: 0.99,
  source: 'ai',
}

beforeEach(() => {
  useLabelStore.setState({ labels: {}, userCorrections: [] })
  localStorage.clear()
})

describe('useLabelStore', () => {
  it('starts with no labels', () => {
    expect(useLabelStore.getState().labels).toEqual({})
  })

  it('setLabel assigns a label to a transaction', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    expect(useLabelStore.getState().labels['tx-1']).toEqual(LABEL_A)
  })

  it('removeLabel removes a label', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().removeLabel('tx-1')
    expect(useLabelStore.getState().labels['tx-1']).toBeUndefined()
  })

  it('bulkSetLabels sets multiple labels at once', () => {
    useLabelStore.getState().bulkSetLabels({ 'tx-1': LABEL_A, 'tx-2': LABEL_B })
    const { labels } = useLabelStore.getState()
    expect(labels['tx-1']).toEqual(LABEL_A)
    expect(labels['tx-2']).toEqual(LABEL_B)
  })

  it('bulkSetLabels does not overwrite existing user labels', () => {
    const userLabel: TransactionLabel = { ...LABEL_A, source: 'user' }
    useLabelStore.getState().setLabel('tx-1', userLabel)
    useLabelStore.getState().bulkSetLabels({ 'tx-1': LABEL_B })
    expect(useLabelStore.getState().labels['tx-1']).toEqual(userLabel)
  })

  it('correctLabel updates label, sets source to user, and records correction', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().correctLabel('tx-1', '스타벅스 강남점', {
      category: 'cafe',
      tags: ['카페', '데이트'],
    })
    const label = useLabelStore.getState().labels['tx-1']
    expect(label?.category).toBe('cafe')
    expect(label?.tags).toEqual(['카페', '데이트'])
    expect(label?.source).toBe('user')
    expect(label?.confidence).toBe(1)
    const corrections = useLabelStore.getState().userCorrections
    expect(corrections).toHaveLength(1)
    expect(corrections[0].storeName).toBe('스타벅스 강남점')
    expect(corrections[0].userCategory).toBe('cafe')
  })

  it('getUnlabeledIds returns ids without labels', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    const unlabeled = useLabelStore.getState().getUnlabeledIds(['tx-1', 'tx-2', 'tx-3'])
    expect(unlabeled).toEqual(['tx-2', 'tx-3'])
  })

  it('getReviewQueue returns labels with confidence below threshold', () => {
    const lowConf: TransactionLabel = { ...LABEL_A, confidence: 0.5 }
    useLabelStore.getState().setLabel('tx-1', lowConf)
    useLabelStore.getState().setLabel('tx-2', LABEL_B)
    const queue = useLabelStore.getState().getReviewQueue()
    expect(queue).toEqual(['tx-1'])
  })

  it('clearAll resets labels and corrections', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().correctLabel('tx-1', 'test', { category: 'cafe' })
    useLabelStore.getState().clearAll()
    expect(useLabelStore.getState().labels).toEqual({})
    expect(useLabelStore.getState().userCorrections).toEqual([])
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/features/labeling/model/__tests__/label-store.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement label store**

```typescript
// src/features/labeling/model/label-store.ts

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TransactionLabel } from './types'

export type UserCorrection = {
  storeName: string
  userCategory: string
  userTags?: string[]
}

type LabelState = {
  labels: Record<string, TransactionLabel>
  userCorrections: UserCorrection[]
  setLabel: (transactionId: string, label: TransactionLabel) => void
  removeLabel: (transactionId: string) => void
  bulkSetLabels: (newLabels: Record<string, TransactionLabel>) => void
  correctLabel: (
    transactionId: string,
    storeName: string,
    updates: { flow?: TransactionLabel['flow']; category?: string; tags?: string[] },
  ) => void
  getUnlabeledIds: (allIds: string[]) => string[]
  getReviewQueue: () => string[]
  clearAll: () => void
}

const REVIEW_THRESHOLD = 0.7

export const useLabelStore = create<LabelState>()(
  persist(
    (set, get) => ({
      labels: {},
      userCorrections: [],

      setLabel: (transactionId, label) =>
        set((state) => ({ labels: { ...state.labels, [transactionId]: label } })),

      removeLabel: (transactionId) =>
        set((state) => {
          const { [transactionId]: _, ...rest } = state.labels
          return { labels: rest }
        }),

      bulkSetLabels: (newLabels) =>
        set((state) => {
          const merged = { ...state.labels }
          for (const [id, label] of Object.entries(newLabels)) {
            if (merged[id]?.source === 'user') continue
            merged[id] = label
          }
          return { labels: merged }
        }),

      correctLabel: (transactionId, storeName, updates) =>
        set((state) => {
          const existing = state.labels[transactionId]
          if (!existing) return state

          const corrected: TransactionLabel = {
            ...existing,
            ...(updates.flow && { flow: updates.flow }),
            ...(updates.category && { category: updates.category }),
            ...(updates.tags && { tags: updates.tags }),
            source: 'user',
            confidence: 1,
          }

          const correction: UserCorrection = {
            storeName,
            userCategory: updates.category ?? existing.category,
            userTags: updates.tags,
          }

          return {
            labels: { ...state.labels, [transactionId]: corrected },
            userCorrections: [...state.userCorrections, correction],
          }
        }),

      getUnlabeledIds: (allIds) => {
        const { labels } = get()
        return allIds.filter((id) => !labels[id])
      },

      getReviewQueue: () => {
        const { labels } = get()
        return Object.entries(labels)
          .filter(([, label]) => label.confidence < REVIEW_THRESHOLD && label.source !== 'user')
          .map(([id]) => id)
      },

      clearAll: () => set({ labels: {}, userCorrections: [] }),
    }),
    { name: 'be-rich-labels' }
  )
)
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/features/labeling/model/__tests__/label-store.test.ts`
Expected: 9 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/labeling/model/label-store.ts src/features/labeling/model/__tests__/label-store.test.ts
git commit -m "feat(labeling): add label store with bulk set, correction, and review queue"
```

---

### Task 4: v1 Tag Migration

**Files:**
- Create: `src/features/labeling/model/__tests__/migration.test.ts`
- Create: `src/features/labeling/model/migration.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// src/features/labeling/model/__tests__/migration.test.ts

import { describe, it, expect } from 'vitest'
import { migrateTagToLabel, migrateAllTags } from '../migration'

describe('migrateTagToLabel', () => {
  it('maps food tag to variable-expense + food category', () => {
    const label = migrateTagToLabel({ category: 'food', label: '식비' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('food')
    expect(label.tags).toEqual(['식비'])
    expect(label.confidence).toBe(0)
    expect(label.source).toBe('user')
  })

  it('maps income tag to regular-income + salary category', () => {
    const label = migrateTagToLabel({ category: 'income', label: '소득' })
    expect(label.flow).toBe('regular-income')
    expect(label.category).toBe('salary')
  })

  it('maps transport tag to variable-expense + transport', () => {
    const label = migrateTagToLabel({ category: 'transport', label: '교통' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('transport')
  })

  it('maps subscription tag to fixed-expense + subscription', () => {
    const label = migrateTagToLabel({ category: 'subscription', label: '구독' })
    expect(label.flow).toBe('fixed-expense')
    expect(label.category).toBe('subscription')
  })

  it('maps insurance tag to fixed-expense + insurance', () => {
    const label = migrateTagToLabel({ category: 'insurance', label: '보험' })
    expect(label.flow).toBe('fixed-expense')
    expect(label.category).toBe('insurance')
  })

  it('maps shopping tag to variable-expense + shopping', () => {
    const label = migrateTagToLabel({ category: 'shopping', label: '커스텀라벨' })
    expect(label.flow).toBe('variable-expense')
    expect(label.category).toBe('shopping')
    expect(label.tags).toEqual(['커스텀라벨'])
  })
})

describe('migrateAllTags', () => {
  it('converts all tag entries to labels', () => {
    const tags = {
      'tx-1': { category: 'food' as const, label: '점심' },
      'tx-2': { category: 'income' as const, label: '급여' },
    }
    const labels = migrateAllTags(tags)
    expect(Object.keys(labels)).toHaveLength(2)
    expect(labels['tx-1'].category).toBe('food')
    expect(labels['tx-2'].category).toBe('salary')
  })

  it('returns empty object for empty input', () => {
    expect(migrateAllTags({})).toEqual({})
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/features/labeling/model/__tests__/migration.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement migration**

```typescript
// src/features/labeling/model/migration.ts

import type { FlowType, TransactionLabel } from './types'

type V1TagCategory = 'food' | 'transport' | 'subscription' | 'income' | 'shopping' | 'insurance'
type V1TagEntry = { category: V1TagCategory; label: string }

const CATEGORY_MAP: Record<V1TagCategory, { flow: FlowType; category: string }> = {
  food: { flow: 'variable-expense', category: 'food' },
  transport: { flow: 'variable-expense', category: 'transport' },
  subscription: { flow: 'fixed-expense', category: 'subscription' },
  income: { flow: 'regular-income', category: 'salary' },
  shopping: { flow: 'variable-expense', category: 'shopping' },
  insurance: { flow: 'fixed-expense', category: 'insurance' },
}

export function migrateTagToLabel(tag: V1TagEntry): TransactionLabel {
  const mapping = CATEGORY_MAP[tag.category]
  return {
    flow: mapping.flow,
    category: mapping.category,
    tags: [tag.label],
    confidence: 0,
    source: 'user',
  }
}

export function migrateAllTags(
  tags: Record<string, V1TagEntry>,
): Record<string, TransactionLabel> {
  const labels: Record<string, TransactionLabel> = {}
  for (const [id, tag] of Object.entries(tags)) {
    labels[id] = migrateTagToLabel(tag)
  }
  return labels
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/features/labeling/model/__tests__/migration.test.ts`
Expected: 8 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/labeling/model/migration.ts src/features/labeling/model/__tests__/migration.test.ts
git commit -m "feat(labeling): add v1 tag to v2 label migration utility"
```

---

### Task 5: Labeling Feature Barrel

**Files:**
- Create: `src/features/labeling/index.ts`

- [ ] **Step 1: Create barrel export**

```typescript
// src/features/labeling/index.ts

export type { FlowType, TransactionLabel, CategoryConfig } from './model/types'
export { FLOW_LABELS, DEFAULT_CATEGORIES } from './model/types'
export { useCategoryStore } from './model/category-store'
export { useLabelStore, type UserCorrection } from './model/label-store'
export { migrateTagToLabel, migrateAllTags } from './model/migration'
```

- [ ] **Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/features/labeling/index.ts
git commit -m "feat(labeling): add barrel export for labeling feature"
```

---

### Task 6: Mock Data — Bank & Card

**Files:**
- Create: `src/shared/mock/bank.ts`
- Create: `src/shared/mock/card.ts`

This task creates the mock financial data for bank and card domains. Data covers 3 months (current month and 2 months prior). All dates are computed relative to the current date so the data always feels "recent."

- [ ] **Step 1: Create mock bank data**

```typescript
// src/shared/mock/bank.ts

function getMonthDates(): { current: string; m1: string; m2: string } {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const fmt = (d: Date) => {
    const yy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    return `${yy}${mm}`
  }
  return {
    current: fmt(new Date(y, m)),
    m1: fmt(new Date(y, m - 1)),
    m2: fmt(new Date(y, m - 2)),
  }
}

function bankTxId(account: string, date: string, time: string, amount: number): string {
  return `bank-0004-${account}-${date}-${time}-${amount}`
}

function buildBankTransactions(monthPrefix: string, account: string) {
  return [
    { date: `${monthPrefix}01`, time: '090000', desc: '급여', inAmt: 3000000, outAmt: 0, balance: 5200000 },
    { date: `${monthPrefix}05`, time: '100000', desc: '월세 이체', inAmt: 0, outAmt: 500000, balance: 4700000 },
    { date: `${monthPrefix}05`, time: '103000', desc: '관리비', inAmt: 0, outAmt: 120000, balance: 4580000 },
    { date: `${monthPrefix}10`, time: '140000', desc: '전기요금', inAmt: 0, outAmt: 45000, balance: 4535000 },
    { date: `${monthPrefix}12`, time: '120000', desc: 'ATM 출금', inAmt: 0, outAmt: 200000, balance: 4335000 },
    { date: `${monthPrefix}15`, time: '140000', desc: '수도요금', inAmt: 0, outAmt: 28000, balance: 4307000 },
    { date: `${monthPrefix}17`, time: '183000', desc: 'ATM 출금', inAmt: 0, outAmt: 100000, balance: 4207000 },
    { date: `${monthPrefix}20`, time: '100000', desc: '가스요금', inAmt: 0, outAmt: 35000, balance: 4172000 },
    { date: `${monthPrefix}20`, time: '130000', desc: '통신비 SK텔레콤', inAmt: 0, outAmt: 59000, balance: 4113000 },
    { date: `${monthPrefix}22`, time: '150000', desc: '국민연금', inAmt: 0, outAmt: 203400, balance: 3909600 },
    { date: `${monthPrefix}22`, time: '150500', desc: '건강보험', inAmt: 0, outAmt: 125800, balance: 3783800 },
    { date: `${monthPrefix}25`, time: '090000', desc: '적금 이체', inAmt: 0, outAmt: 500000, balance: 3283800 },
    { date: `${monthPrefix}25`, time: '120000', desc: 'ATM 출금', inAmt: 0, outAmt: 300000, balance: 2983800 },
    { date: `${monthPrefix}28`, time: '140000', desc: '이자 입금', inAmt: 1200, outAmt: 0, balance: 2985000 },
    { date: `${monthPrefix}28`, time: '180000', desc: '체크카드 환급', inAmt: 15000, outAmt: 0, balance: 3000000 },
  ]
}

export function getMockBankAccounts() {
  return [
    {
      resAccount: '123-456-789012',
      resAccountDisplay: '123-***-789012',
      resAccountBalance: '3000000',
      resAccountNickName: '급여통장',
      resAccountName: '국민 입출금통장',
    },
    {
      resAccount: '987-654-321098',
      resAccountDisplay: '987-***-321098',
      resAccountBalance: '8500000',
      resAccountNickName: '저축통장',
      resAccountName: '국민 정기적금',
    },
  ]
}

export function getMockBankTransactions() {
  const months = getMonthDates()
  const account = '123-456-789012'
  const allTx: Record<string, unknown>[] = []

  for (const prefix of [months.m2, months.m1, months.current]) {
    for (const tx of buildBankTransactions(prefix, account)) {
      const amount = tx.inAmt > 0 ? tx.inAmt : -tx.outAmt
      allTx.push({
        resAccountTrDate: tx.date,
        resAccountTrTime: tx.time,
        resAccountDesc1: tx.desc,
        resAccountDesc2: '',
        resAccountOut: String(tx.outAmt),
        resAccountIn: String(tx.inAmt),
        resAfterTranBalance: String(tx.balance),
        _id: bankTxId(account, tx.date, tx.time, amount),
      })
    }
  }

  return allTx
}
```

- [ ] **Step 2: Create mock card data**

```typescript
// src/shared/mock/card.ts

function getMonthDates(): { current: string; m1: string; m2: string } {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const fmt = (d: Date) => {
    const yy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    return `${yy}${mm}`
  }
  return {
    current: fmt(new Date(y, m)),
    m1: fmt(new Date(y, m - 1)),
    m2: fmt(new Date(y, m - 2)),
  }
}

type MockCardTx = {
  day: string
  time: string
  store: string
  amount: number
  category: string
}

const MONTHLY_PATTERN: MockCardTx[] = [
  // 구독 (3건)
  { day: '01', time: '000000', store: '넷플릭스', amount: 17000, category: 'subscription' },
  { day: '05', time: '000000', store: '유튜브 프리미엄', amount: 14900, category: 'subscription' },
  { day: '10', time: '000000', store: '스포티파이', amount: 10900, category: 'subscription' },
  // 식비 (20건)
  { day: '01', time: '121500', store: '김밥천국 역삼점', amount: 8000, category: 'food' },
  { day: '02', time: '121000', store: '맥도날드 강남DT', amount: 9500, category: 'food' },
  { day: '03', time: '125000', store: '이삭토스트 선릉점', amount: 4500, category: 'food' },
  { day: '04', time: '122000', store: '한솥도시락 역삼점', amount: 7000, category: 'food' },
  { day: '05', time: '183000', store: '교촌치킨 강남점', amount: 21000, category: 'food' },
  { day: '07', time: '120000', store: '서브웨이 역삼역', amount: 9900, category: 'food' },
  { day: '08', time: '190000', store: '피자헛 강남점', amount: 25000, category: 'food' },
  { day: '09', time: '121500', store: '김밥천국 역삼점', amount: 8500, category: 'food' },
  { day: '11', time: '122000', store: '맘스터치 선릉점', amount: 7800, category: 'food' },
  { day: '12', time: '191000', store: '본죽 강남점', amount: 9000, category: 'food' },
  { day: '14', time: '121000', store: '편의점 CU 역삼점', amount: 4200, category: 'food' },
  { day: '16', time: '183000', store: 'BBQ치킨 강남점', amount: 22000, category: 'food' },
  { day: '18', time: '122000', store: '김밥천국 역삼점', amount: 8000, category: 'food' },
  { day: '19', time: '190000', store: '족발야시장 강남점', amount: 18000, category: 'food' },
  { day: '21', time: '121500', store: '편의점 GS25 선릉점', amount: 5800, category: 'food' },
  { day: '23', time: '120000', store: '한솥도시락 역삼점', amount: 7000, category: 'food' },
  { day: '25', time: '193000', store: '굽네치킨 강남점', amount: 20000, category: 'food' },
  { day: '27', time: '121000', store: '맥도날드 강남DT', amount: 12500, category: 'food' },
  { day: '29', time: '185000', store: '교촌치킨 강남점', amount: 19000, category: 'food' },
  { day: '30', time: '121500', store: '이삭토스트 선릉점', amount: 4500, category: 'food' },
  // 카페 (10건)
  { day: '01', time: '083000', store: '스타벅스 강남역점', amount: 5500, category: 'cafe' },
  { day: '03', time: '084500', store: '투썸플레이스 역삼점', amount: 6500, category: 'cafe' },
  { day: '06', time: '083000', store: '스타벅스 강남역점', amount: 5500, category: 'cafe' },
  { day: '08', time: '090000', store: '메가커피 선릉역점', amount: 4500, category: 'cafe' },
  { day: '11', time: '085000', store: '컴포즈커피 역삼점', amount: 4500, category: 'cafe' },
  { day: '14', time: '083000', store: '스타벅스 강남역점', amount: 6800, category: 'cafe' },
  { day: '17', time: '084000', store: '투썸플레이스 역삼점', amount: 7000, category: 'cafe' },
  { day: '20', time: '083000', store: '스타벅스 강남역점', amount: 5500, category: 'cafe' },
  { day: '24', time: '090000', store: '메가커피 선릉역점', amount: 4500, category: 'cafe' },
  { day: '28', time: '084000', store: '스타벅스 강남역점', amount: 6300, category: 'cafe' },
  // 교통 (15건)
  { day: '01', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '02', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '03', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '04', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '05', time: '233000', store: '카카오택시', amount: 12000, category: 'transport' },
  { day: '07', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '08', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '09', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '11', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '12', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '14', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '15', time: '230000', store: '카카오택시', amount: 9500, category: 'transport' },
  { day: '16', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '18', time: '080000', store: '서울교통공사', amount: 1400, category: 'transport' },
  { day: '22', time: '234500', store: '카카오택시', amount: 15000, category: 'transport' },
  // 쇼핑 (8건)
  { day: '02', time: '140000', store: '쿠팡', amount: 32000, category: 'shopping' },
  { day: '06', time: '153000', store: '올리브영 강남점', amount: 28000, category: 'shopping' },
  { day: '10', time: '190000', store: '무신사스토어', amount: 55000, category: 'shopping' },
  { day: '13', time: '143000', store: '다이소 역삼점', amount: 15000, category: 'shopping' },
  { day: '17', time: '160000', store: '쿠팡', amount: 45000, category: 'shopping' },
  { day: '21', time: '200000', store: '네이버쇼핑', amount: 38000, category: 'shopping' },
  { day: '26', time: '150000', store: '쿠팡', amount: 22000, category: 'shopping' },
  { day: '29', time: '170000', store: '올리브영 강남점', amount: 18500, category: 'shopping' },
  // 의료 (2건)
  { day: '09', time: '100000', store: '연세세브란스 내과', amount: 15000, category: 'medical' },
  { day: '09', time: '103000', store: '올리브약국', amount: 8500, category: 'medical' },
  // 문화 (5건)
  { day: '06', time: '180000', store: 'CGV 강남', amount: 15000, category: 'culture' },
  { day: '13', time: '190000', store: '교보문고 강남점', amount: 18000, category: 'culture' },
  { day: '20', time: '170000', store: 'CGV 강남', amount: 15000, category: 'culture' },
  { day: '26', time: '200000', store: '멜론 티켓', amount: 22000, category: 'culture' },
  { day: '28', time: '150000', store: '교보문고 강남점', amount: 16500, category: 'culture' },
  // 기타 (7건)
  { day: '03', time: '120000', store: '세탁특공대 역삼점', amount: 8000, category: 'other' },
  { day: '07', time: '190000', store: '이마트24 선릉점', amount: 12000, category: 'other' },
  { day: '15', time: '140000', store: '세탁특공대 역삼점', amount: 6000, category: 'other' },
  { day: '19', time: '110000', store: '미니스톱 강남점', amount: 3500, category: 'other' },
  { day: '22', time: '160000', store: '공영주차장', amount: 5000, category: 'other' },
  { day: '25', time: '100000', store: '코인워시 역삼점', amount: 4000, category: 'other' },
  { day: '27', time: '180000', store: '이마트24 선릉점', amount: 8500, category: 'other' },
]

export function cardTxId(date: string, time: string, amount: number): string {
  return `card-0306-${date}-${time}-${amount}`
}

export function getMockCardApprovals() {
  const months = getMonthDates()
  const allApprovals: Record<string, unknown>[] = []

  for (const prefix of [months.m2, months.m1, months.current]) {
    for (const tx of MONTHLY_PATTERN) {
      const date = `${prefix}${tx.day}`
      allApprovals.push({
        resUsedDate: date,
        resUsedTime: tx.time,
        resMemberStoreName: tx.store,
        resUsedAmount: String(tx.amount),
        resCardName: '신한 Deep Dream',
        resInstallmentCount: '0',
        _category: tx.category,
        _id: cardTxId(date, tx.time, tx.amount),
      })
    }
  }

  return allApprovals
}

export { MONTHLY_PATTERN }
```

- [ ] **Step 3: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 4: Commit**

```bash
git add src/shared/mock/bank.ts src/shared/mock/card.ts
git commit -m "feat(mock): add bank and card mock data generators"
```

---

### Task 7: Mock Data — Securities, Insurance & Labels

**Files:**
- Create: `src/shared/mock/securities.ts`
- Create: `src/shared/mock/insurance.ts`
- Create: `src/shared/mock/labels.ts`
- Create: `src/shared/mock/index.ts`
- Create: `src/shared/mock/__tests__/mock-data.test.ts`

- [ ] **Step 1: Create securities mock data**

```typescript
// src/shared/mock/securities.ts

export function getMockSecuritiesAccounts() {
  return [
    {
      resAccount: 'SEC-001-234567',
      resAccountName: '삼성증권 종합계좌',
      resTotalEvalAmt: '8000000',
      resTotalBalance: '7600000',
      resTotalProfitRate: '5.26',
      resTotalProfitAmt: '400000',
    },
  ]
}
```

- [ ] **Step 2: Create insurance mock data**

```typescript
// src/shared/mock/insurance.ts

export function getMockInsuranceContracts() {
  return [
    {
      resContractNo: 'INS-2023-001',
      resProductName: '삼성화재 실손의료보험',
      resContractStatus: '정상',
      resPaidAmount: '1440000',
      resRefundAmount: '850000',
      resMonthlyPremium: '48000',
      resContractDate: '20230301',
      resExpiryDate: '20530301',
    },
    {
      resContractNo: 'INS-2022-002',
      resProductName: '한화생명 무배당 종신보험',
      resContractStatus: '정상',
      resPaidAmount: '3600000',
      resRefundAmount: '2100000',
      resMonthlyPremium: '75000',
      resContractDate: '20220601',
      resExpiryDate: '20720601',
    },
  ]
}
```

- [ ] **Step 3: Create mock labels**

This generates pre-assigned labels for every mock transaction. Bank transaction IDs use the `_id` field from the mock data. Card transaction IDs use the `_id` field from card mock data.

```typescript
// src/shared/mock/labels.ts

import type { TransactionLabel, FlowType } from '@/features/labeling/model/types'
import { getMockBankTransactions } from './bank'
import { getMockCardApprovals } from './card'

type CategoryToFlow = Record<string, FlowType>

const CATEGORY_FLOW_MAP: CategoryToFlow = {
  salary: 'regular-income',
  housing: 'fixed-expense',
  telecom: 'fixed-expense',
  subscription: 'fixed-expense',
  insurance: 'fixed-expense',
  food: 'variable-expense',
  cafe: 'variable-expense',
  transport: 'variable-expense',
  shopping: 'variable-expense',
  medical: 'variable-expense',
  culture: 'variable-expense',
  other: 'variable-expense',
  investment: 'irregular-expense',
}

function bankDescToCategory(desc: string): { category: string; tags: string[]; flow: FlowType } {
  if (desc.includes('급여')) return { category: 'salary', tags: ['급여'], flow: 'regular-income' }
  if (desc.includes('월세')) return { category: 'housing', tags: ['월세'], flow: 'fixed-expense' }
  if (desc.includes('관리비')) return { category: 'housing', tags: ['관리비'], flow: 'fixed-expense' }
  if (desc.includes('전기')) return { category: 'housing', tags: ['전기요금'], flow: 'fixed-expense' }
  if (desc.includes('수도')) return { category: 'housing', tags: ['수도요금'], flow: 'fixed-expense' }
  if (desc.includes('가스')) return { category: 'housing', tags: ['가스요금'], flow: 'fixed-expense' }
  if (desc.includes('통신') || desc.includes('SK텔레콤')) return { category: 'telecom', tags: ['통신비'], flow: 'fixed-expense' }
  if (desc.includes('국민연금')) return { category: 'insurance', tags: ['국민연금'], flow: 'fixed-expense' }
  if (desc.includes('건강보험')) return { category: 'insurance', tags: ['건강보험'], flow: 'fixed-expense' }
  if (desc.includes('적금')) return { category: 'investment', tags: ['적금'], flow: 'fixed-expense' }
  if (desc.includes('ATM')) return { category: 'other', tags: ['현금인출'], flow: 'variable-expense' }
  if (desc.includes('이자')) return { category: 'side-income', tags: ['이자'], flow: 'irregular-income' }
  if (desc.includes('환급')) return { category: 'side-income', tags: ['환급'], flow: 'irregular-income' }
  return { category: 'other', tags: [], flow: 'variable-expense' }
}

export function generateMockLabels(): Record<string, TransactionLabel> {
  const labels: Record<string, TransactionLabel> = {}

  const bankTxs = getMockBankTransactions()
  for (const tx of bankTxs) {
    const id = tx._id as string
    const desc = tx.resAccountDesc1 as string
    const mapping = bankDescToCategory(desc)
    labels[id] = {
      flow: mapping.flow,
      category: mapping.category,
      tags: mapping.tags,
      confidence: 0.95,
      source: 'ai',
    }
  }

  const cardApprovals = getMockCardApprovals()
  for (const ap of cardApprovals) {
    const id = ap._id as string
    const category = ap._category as string
    const store = ap.resMemberStoreName as string
    const flow = CATEGORY_FLOW_MAP[category] ?? 'variable-expense'
    labels[id] = {
      flow,
      category,
      tags: [store],
      confidence: 0.92,
      source: 'ai',
    }
  }

  return labels
}
```

- [ ] **Step 4: Create barrel export**

```typescript
// src/shared/mock/index.ts

export { getMockBankAccounts, getMockBankTransactions } from './bank'
export { getMockCardApprovals } from './card'
export { getMockSecuritiesAccounts } from './securities'
export { getMockInsuranceContracts } from './insurance'
export { generateMockLabels } from './labels'

export function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_USE_MOCK === 'true'
}
```

- [ ] **Step 5: Write tests for mock data consistency**

```typescript
// src/shared/mock/__tests__/mock-data.test.ts

import { describe, it, expect } from 'vitest'
import { getMockBankAccounts, getMockBankTransactions } from '../bank'
import { getMockCardApprovals } from '../card'
import { getMockSecuritiesAccounts } from '../securities'
import { getMockInsuranceContracts } from '../insurance'
import { generateMockLabels } from '../labels'

describe('mock data', () => {
  it('bank accounts has 2 accounts', () => {
    expect(getMockBankAccounts()).toHaveLength(2)
  })

  it('bank transactions has 45 records (15 per month × 3)', () => {
    expect(getMockBankTransactions()).toHaveLength(45)
  })

  it('bank transactions all have _id field', () => {
    const txs = getMockBankTransactions()
    for (const tx of txs) {
      expect(tx._id).toBeDefined()
      expect(typeof tx._id).toBe('string')
      expect((tx._id as string).startsWith('bank-')).toBe(true)
    }
  })

  it('card approvals has 210 records (70 per month × 3)', () => {
    expect(getMockCardApprovals()).toHaveLength(210)
  })

  it('card approvals all have _id field', () => {
    const approvals = getMockCardApprovals()
    for (const ap of approvals) {
      expect(ap._id).toBeDefined()
      expect((ap._id as string).startsWith('card-')).toBe(true)
    }
  })

  it('securities has 1 account', () => {
    expect(getMockSecuritiesAccounts()).toHaveLength(1)
  })

  it('insurance has 2 contracts', () => {
    expect(getMockInsuranceContracts()).toHaveLength(2)
  })

  it('labels exist for every bank and card transaction', () => {
    const labels = generateMockLabels()
    const bankIds = getMockBankTransactions().map((tx) => tx._id as string)
    const cardIds = getMockCardApprovals().map((ap) => ap._id as string)
    const allIds = [...bankIds, ...cardIds]

    for (const id of allIds) {
      expect(labels[id]).toBeDefined()
      expect(labels[id].flow).toBeDefined()
      expect(labels[id].category).toBeDefined()
      expect(labels[id].source).toBe('ai')
    }
  })

  it('total mock label count equals bank + card transactions', () => {
    const labels = generateMockLabels()
    const expectedCount = getMockBankTransactions().length + getMockCardApprovals().length
    expect(Object.keys(labels)).toHaveLength(expectedCount)
  })
})
```

- [ ] **Step 6: Run tests**

Run: `npx vitest run src/shared/mock/__tests__/mock-data.test.ts`
Expected: 9 tests PASS

- [ ] **Step 7: Commit**

```bash
git add src/shared/mock/
git commit -m "feat(mock): add complete mock data with securities, insurance, labels, and tests"
```

---

### Task 8: Mock Mode in Route Handlers

**Files:**
- Modify: `src/app/api/codef/bank/route.ts`
- Modify: `src/app/api/codef/card/route.ts`
- Modify: `src/app/api/codef/securities/route.ts`
- Modify: `src/app/api/codef/insurance/route.ts`

- [ ] **Step 1: Update bank route handler**

Add this block at the top of the `POST` function in `src/app/api/codef/bank/route.ts`, before the existing body parsing:

```typescript
// Add import at top of file:
import { isMockMode, getMockBankAccounts, getMockBankTransactions } from '@/shared/mock'

// Add at the start of the POST function, before `let body: unknown`:
if (isMockMode()) {
  let body: Record<string, unknown> = {}
  try { body = await request.json() } catch { /* empty */ }
  const type = body.type as string | undefined
  if (type === 'transactions') {
    return NextResponse.json({ transactions: getMockBankTransactions() })
  }
  return NextResponse.json({ accounts: getMockBankAccounts() })
}
```

The full `POST` function should become:

```typescript
export async function POST(request: Request) {
  if (isMockMode()) {
    let body: Record<string, unknown> = {}
    try { body = await request.json() } catch { /* empty */ }
    const type = body.type as string | undefined
    if (type === 'transactions') {
      return NextResponse.json({ transactions: getMockBankTransactions() })
    }
    return NextResponse.json({ accounts: getMockBankAccounts() })
  }

  // ... existing code unchanged ...
}
```

- [ ] **Step 2: Update card route handler**

Add mock mode check at the top of `POST` in `src/app/api/codef/card/route.ts`:

```typescript
// Add import at top:
import { isMockMode, getMockCardApprovals } from '@/shared/mock'

// Add at start of POST function:
if (isMockMode()) {
  return NextResponse.json({ approvals: getMockCardApprovals() })
}
```

- [ ] **Step 3: Update securities route handler**

Add mock mode check at the top of `POST` in `src/app/api/codef/securities/route.ts`:

```typescript
// Add import at top:
import { isMockMode, getMockSecuritiesAccounts } from '@/shared/mock'

// Add at start of POST function:
if (isMockMode()) {
  return NextResponse.json({ accounts: getMockSecuritiesAccounts() })
}
```

- [ ] **Step 4: Update insurance route handler**

Add mock mode check at the top of `POST` in `src/app/api/codef/insurance/route.ts`:

```typescript
// Add import at top:
import { isMockMode, getMockInsuranceContracts } from '@/shared/mock'

// Add at start of POST function:
if (isMockMode()) {
  return NextResponse.json({ contracts: getMockInsuranceContracts() })
}
```

- [ ] **Step 5: Add NEXT_PUBLIC_USE_MOCK to .env.local**

Create or update `.env.local`:
```
NEXT_PUBLIC_USE_MOCK=true
```

- [ ] **Step 6: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 7: Commit**

```bash
git add src/app/api/codef/bank/route.ts src/app/api/codef/card/route.ts src/app/api/codef/securities/route.ts src/app/api/codef/insurance/route.ts
git commit -m "feat(mock): add mock mode to all Codef route handlers"
```

---

### Task 9: Dashboard Integration — Label Store + Mock Init

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/features/dashboard/index.ts`

This task replaces `useTagStore` usage in the dashboard with `useLabelStore`, adds mock connection initialization, and loads mock labels on first visit in mock mode.

- [ ] **Step 1: Update dashboard page imports and state**

In `src/app/page.tsx`, replace the tag-related imports and add labeling imports:

Replace:
```typescript
import { useTagStore, DEFAULT_TAG_OPTIONS } from '@/features/transactions'
import { TagPicker } from '@/features/transactions'
```

With:
```typescript
import { useLabelStore, useCategoryStore, DEFAULT_CATEGORIES } from '@/features/labeling'
import { isMockMode, generateMockLabels } from '@/shared/mock'
```

- [ ] **Step 2: Add mock connection initialization**

Add a `useEffect` for mock mode initialization, after the existing `useEffect(() => { loadData() }, [loadData])`. This sets up fake connected institutions so the data-fetching flow works in mock mode:

```typescript
useEffect(() => {
  if (!isMockMode()) return
  if (connectedId) return
  const { setConnectedId, addInstitution } = useConnectStore.getState()
  setConnectedId('mock-connected-id', { code: '0004', name: '국민은행', businessType: 'BK' })
  addInstitution({ code: '0306', name: '신한카드', businessType: 'CD' })
  addInstitution({ code: '0247', name: '삼성증권', businessType: 'ST' })
  addInstitution({ code: '0050', name: '삼성화재', businessType: 'IS' })
}, [connectedId])
```

- [ ] **Step 3: Add mock label loading**

Add another `useEffect` to load mock labels into label-store when in mock mode and data has been fetched:

```typescript
useEffect(() => {
  if (!isMockMode()) return
  if (transactions.length === 0) return
  const { labels, bulkSetLabels } = useLabelStore.getState()
  if (Object.keys(labels).length > 0) return
  bulkSetLabels(generateMockLabels())
}, [transactions.length])
```

- [ ] **Step 4: Replace tag-store usage with label-store**

In the dashboard component, replace `tagStore` references:

Replace:
```typescript
const tagStore = useTagStore()
```

With:
```typescript
const labelStore = useLabelStore()
const { getCategoryLabel } = useCategoryStore()
```

Replace the `TAG_COLORS` constant with one that covers v2 categories:
```typescript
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
```

Replace the `displayRows` computation:
```typescript
const displayRows = filteredTransactions.map((tx) => {
  const row = toTransactionRowData(tx)
  const label = labelStore.labels[tx.id]
  if (label) {
    row.tagCategory = label.category
    row.tagLabel = getCategoryLabel(label.category)
  }
  return row
})
```

Replace the `spendingData` computation:
```typescript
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
```

Replace the tag summary section at the bottom (the `DEFAULT_TAG_OPTIONS.filter` block) with:
```typescript
{spendingData.map((data) => (
  <GlassCard key={data.label} variant="sm" className="px-3 py-1.5 text-[11px] font-medium text-[var(--color-txt-secondary)]">
    {data.label}{' '}
    <strong className="font-bold text-[rgba(255,255,255,0.88)]">{formatKRW(data.amount)}</strong>
  </GlassCard>
))}
```

- [ ] **Step 5: Update TransactionRowData to accept string category**

In `src/shared/ui/transaction-row.tsx`, the `tagCategory` field is typed as `TagCategory`. Update it to accept `string` so it works with the new category system:

Change:
```typescript
export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  dotColor: string
  tagCategory?: TagCategory
  tagLabel?: string
}
```

To:
```typescript
export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  dotColor: string
  tagCategory?: string
  tagLabel?: string
}
```

Update the Tag rendering in TransactionRow to handle dynamic categories. Replace:
```typescript
{data.tagCategory && data.tagLabel ? (
  <Tag category={data.tagCategory}>{data.tagLabel}</Tag>
) : (
```

With:
```typescript
{data.tagCategory && data.tagLabel ? (
  <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[var(--color-tag-bg)] border-[0.5px] border-[var(--color-tag-border)] text-[rgba(255,255,255,0.85)]">
    {data.tagLabel}
  </span>
) : (
```

Remove the unused `Tag` and `TagCategory` imports from `transaction-row.tsx`.

- [ ] **Step 6: Update shared/ui/index.ts**

Remove the `TagCategory` export from `src/shared/ui/index.ts` if nothing else imports it (the `Tag` component can stay for now):

Check if `TagCategory` is used elsewhere. If only used in `transaction-row.tsx` (which we just changed), remove it from the index:

```typescript
// Keep Tag export but remove TagCategory from re-export if no longer needed
export { Tag } from './tag'
```

- [ ] **Step 7: Remove TagPicker from dashboard**

Remove all `TagPicker`-related code from `page.tsx`:
- Remove `tagPickerId` state: `const [tagPickerId, setTagPickerId] = useState<string | null>(null)`
- Remove `onTagClick` prop from `TransactionRow`
- Remove `tagSlot` prop from `TransactionRow`
- Keep the tag display (now label display) working through `tagCategory`/`tagLabel` on the row data

Note: The `TagPicker` component and `useTagStore` remain in the codebase for now — they'll be replaced by a `LabelEditor` component in Sub-2. Don't delete `src/features/transactions/`.

- [ ] **Step 8: Verify build and existing tests**

Run: `npx tsc --noEmit && npx vitest run`
Expected: Build succeeds, all tests pass

- [ ] **Step 9: Commit**

```bash
git add src/app/page.tsx src/shared/ui/transaction-row.tsx src/shared/ui/index.ts
git commit -m "feat(dashboard): integrate label store and mock data initialization"
```

---

### Task 10: Final Verification

**Files:** None (verification only)

- [ ] **Step 1: Run full test suite**

Run: `npx vitest run`
Expected: All tests pass (existing + new label/category/migration/mock tests)

- [ ] **Step 2: Run build**

Run: `npm run build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Run lint**

Run: `npm run lint:fix`
Expected: No errors

- [ ] **Step 4: Manual verification in browser**

1. Set `NEXT_PUBLIC_USE_MOCK=true` in `.env.local`
2. Run `npm run dev`
3. Open browser — the dashboard should show:
   - Hero card with total balance (~11.5M won: bank 3M + savings 8.5M)
   - 4 domain summary cards (은행/증권/보험/카드)
   - Spending chart with real categories (식비, 카페, 교통, etc.)
   - Transaction list with auto-assigned labels
   - All 255 transactions visible across 3 months
4. Switch between periods (이번달/지난달) — data filters correctly
5. Labels appear on each transaction row

- [ ] **Step 5: Commit any final fixes**

```bash
git add -A
git commit -m "chore: final fixes for sub-1 mock data and label system"
```

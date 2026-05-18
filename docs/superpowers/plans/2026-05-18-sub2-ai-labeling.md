# Sub-2: AI 자동 라벨링 (Gemini Flash) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gemini Flash를 이용한 거래 자동 분류 시스템 — 배치 라벨링, 사용자 피드백 학습, 리뷰 큐, 라벨 편집 UI

**Architecture:** 서버사이드 Gemini API 클라이언트 → POST /api/ai/label 라우트 핸들러 (프롬프트 구성 + JSON 파싱) → 클라이언트 labeling-store가 배치 오케스트레이션. 라벨 편집 UI에서 사용자 수정 시 userCorrections 축적 → 다음 배치에 in-context learning 적용. confidence < 0.7 건은 리뷰 큐에 표시.

**Tech Stack:** Gemini 2.0 Flash API, Zod 4 (스키마 검증), Zustand 5 (labeling-store), React 19, Tailwind CSS v4

---

## File Structure

### New Files

| File | Responsibility |
|------|---------------|
| `src/features/labeling/model/ai-label-types.ts` | AI 라벨링 요청/응답 Zod 스키마 |
| `src/features/labeling/model/__tests__/ai-label-types.test.ts` | 스키마 파싱 테스트 |
| `src/shared/api/gemini-client.ts` | Gemini Flash API 클라이언트 (서버사이드 전용) |
| `src/shared/api/__tests__/gemini-client.test.ts` | Gemini 클라이언트 테스트 |
| `src/app/api/ai/label/route.ts` | POST /api/ai/label 라우트 핸들러 |
| `src/shared/mock/ai-labels.ts` | Mock 모드용 AI 라벨 응답 생성기 |
| `src/features/labeling/model/labeling-store.ts` | 자동 라벨링 오케스트레이션 스토어 |
| `src/features/labeling/model/__tests__/labeling-store.test.ts` | 라벨링 스토어 테스트 |
| `src/features/labeling/ui/label-editor.tsx` | 라벨 편집 팝업 컴포넌트 |
| `src/features/labeling/ui/review-badge.tsx` | 리뷰 대기 배지 컴포넌트 |

### Modified Files

| File | Changes |
|------|---------|
| `src/shared/mock/index.ts` | `generateMockAILabels` 내보내기 추가 |
| `src/features/labeling/index.ts` | 새 모듈 barrel export 추가 |
| `src/shared/ui/transaction-row.tsx` | `reviewPending` prop 추가 (리뷰 대기 표시) |
| `src/app/page.tsx` | 자동 라벨링 트리거, 재분류 버튼, 라벨 편집기 연결 |

---

### Task 1: AI Label Request/Response Schemas

**Files:**
- Create: `src/features/labeling/model/ai-label-types.ts`
- Test: `src/features/labeling/model/__tests__/ai-label-types.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// src/features/labeling/model/__tests__/ai-label-types.test.ts
import { describe, it, expect } from 'vitest'
import {
  AILabelRequestSchema,
  AILabelResponseSchema,
  type AILabelRequest,
  type AILabelResponse,
} from '../ai-label-types'

describe('AILabelRequestSchema', () => {
  it('parses valid request with all fields', () => {
    const input = {
      transactions: [
        { id: 'card-001', date: '20260515', storeName: '스타벅스 강남점', amount: -5500, organization: '신한카드' },
        { id: 'bank-001', date: '20260501', description: '급여', amount: 3000000, organization: '국민은행' },
      ],
      categories: ['food', 'cafe', 'transport'],
      userCorrections: [
        { storeName: '스타벅스', userCategory: 'cafe', userTags: ['데이트'] },
      ],
    }
    const result = AILabelRequestSchema.parse(input)
    expect(result.transactions).toHaveLength(2)
    expect(result.userCorrections).toHaveLength(1)
  })

  it('allows empty userCorrections', () => {
    const input = {
      transactions: [{ id: 'card-001', date: '20260515', amount: -5500, organization: '신한카드' }],
      categories: ['food'],
      userCorrections: [],
    }
    const result = AILabelRequestSchema.parse(input)
    expect(result.userCorrections).toEqual([])
  })

  it('rejects missing transactions', () => {
    expect(() => AILabelRequestSchema.parse({ categories: ['food'] })).toThrow()
  })
})

describe('AILabelResponseSchema', () => {
  it('parses valid response', () => {
    const input = {
      labels: [
        { id: 'card-001', flow: 'variable-expense', category: 'cafe', tags: ['카페'], confidence: 0.95 },
        { id: 'bank-001', flow: 'regular-income', category: 'salary', tags: ['급여'], confidence: 0.99 },
      ],
    }
    const result = AILabelResponseSchema.parse(input)
    expect(result.labels).toHaveLength(2)
    expect(result.labels[0].flow).toBe('variable-expense')
  })

  it('rejects invalid flow type', () => {
    const input = {
      labels: [
        { id: 'x', flow: 'invalid-flow', category: 'food', tags: [], confidence: 0.5 },
      ],
    }
    expect(() => AILabelResponseSchema.parse(input)).toThrow()
  })

  it('clamps confidence to 0-1 range', () => {
    const input = {
      labels: [
        { id: 'x', flow: 'variable-expense', category: 'food', tags: [], confidence: 1.5 },
      ],
    }
    expect(() => AILabelResponseSchema.parse(input)).toThrow()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/labeling/model/__tests__/ai-label-types.test.ts`
Expected: FAIL — module `../ai-label-types` not found

- [ ] **Step 3: Write the implementation**

```typescript
// src/features/labeling/model/ai-label-types.ts
import { z } from 'zod'

const FlowTypeSchema = z.enum([
  'fixed-expense',
  'variable-expense',
  'irregular-expense',
  'regular-income',
  'irregular-income',
])

const TransactionInputSchema = z.object({
  id: z.string(),
  date: z.string(),
  storeName: z.string().optional(),
  description: z.string().optional(),
  amount: z.number(),
  organization: z.string(),
})

const UserCorrectionInputSchema = z.object({
  storeName: z.string(),
  userCategory: z.string(),
  userTags: z.array(z.string()).optional(),
})

export const AILabelRequestSchema = z.object({
  transactions: z.array(TransactionInputSchema).min(1),
  categories: z.array(z.string()),
  userCorrections: z.array(UserCorrectionInputSchema).default([]),
})

const AILabelItemSchema = z.object({
  id: z.string(),
  flow: FlowTypeSchema,
  category: z.string(),
  tags: z.array(z.string()),
  confidence: z.number().min(0).max(1),
})

export const AILabelResponseSchema = z.object({
  labels: z.array(AILabelItemSchema),
})

export type AILabelRequest = z.infer<typeof AILabelRequestSchema>
export type AILabelResponse = z.infer<typeof AILabelResponseSchema>
export type AILabelItem = z.infer<typeof AILabelItemSchema>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/labeling/model/__tests__/ai-label-types.test.ts`
Expected: 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/labeling/model/ai-label-types.ts src/features/labeling/model/__tests__/ai-label-types.test.ts
git commit -m "feat(labeling): add AI label request/response Zod schemas"
```

---

### Task 2: Gemini Flash API Client

**Files:**
- Create: `src/shared/api/gemini-client.ts`
- Test: `src/shared/api/__tests__/gemini-client.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// src/shared/api/__tests__/gemini-client.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.stubEnv('GEMINI_API_KEY', 'test-api-key')

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

describe('geminiGenerateContent', () => {
  beforeEach(() => {
    fetchMock.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('sends correct request to Gemini API', async () => {
    const { geminiGenerateContent } = await import('../gemini-client')

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{
          content: { parts: [{ text: '{"labels":[]}' }] },
        }],
      }),
    })

    const result = await geminiGenerateContent('system prompt', 'user prompt')

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('gemini-2.0-flash')
    expect(url).toContain('key=test-api-key')
    expect(options.method).toBe('POST')

    const body = JSON.parse(options.body)
    expect(body.system_instruction.parts[0].text).toBe('system prompt')
    expect(body.contents[0].parts[0].text).toBe('user prompt')
    expect(result).toBe('{"labels":[]}')
  })

  it('throws on missing API key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.resetModules()
    const { geminiGenerateContent } = await import('../gemini-client')

    await expect(geminiGenerateContent('sys', 'usr')).rejects.toThrow('GEMINI_API_KEY')
  })

  it('throws on non-ok response', async () => {
    vi.resetModules()
    vi.stubEnv('GEMINI_API_KEY', 'test-key')
    const { geminiGenerateContent } = await import('../gemini-client')

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: () => Promise.resolve('Rate limited'),
    })

    await expect(geminiGenerateContent('sys', 'usr')).rejects.toThrow('429')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/shared/api/__tests__/gemini-client.test.ts`
Expected: FAIL — module `../gemini-client` not found

- [ ] **Step 3: Write the implementation**

```typescript
// src/shared/api/gemini-client.ts
const GEMINI_MODEL = 'gemini-2.0-flash'
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

export async function geminiGenerateContent(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set')
  }

  const url = `${GEMINI_BASE_URL}/${GEMINI_MODEL}:generateContent?key=${apiKey}`

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Gemini API error ${res.status}: ${text}`)
  }

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error('Gemini returned empty response')
  }

  return text
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/shared/api/__tests__/gemini-client.test.ts`
Expected: 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/shared/api/gemini-client.ts src/shared/api/__tests__/gemini-client.test.ts
git commit -m "feat(api): add Gemini Flash API client"
```

---

### Task 3: Mock AI Label Response

**Files:**
- Create: `src/shared/mock/ai-labels.ts`
- Modify: `src/shared/mock/index.ts`

- [ ] **Step 1: Write the mock AI label generator**

이 함수는 POST /api/ai/label 요청의 transactions 배열을 받아 결정적(deterministic) 라벨을 반환한다. 기존 `generateMockLabels()`의 매핑 로직을 API 응답 형식에 맞게 재사용.

```typescript
// src/shared/mock/ai-labels.ts
import type { FlowType } from '@/features/labeling/model/types'

type TransactionInput = {
  id: string
  storeName?: string
  description?: string
  amount: number
}

type MockAILabel = {
  id: string
  flow: FlowType
  category: string
  tags: string[]
  confidence: number
}

const STORE_CATEGORY_MAP: Record<string, { category: string; flow: FlowType; tags: string[] }> = {
  '스타벅스': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '이디야': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '투썸': { category: 'cafe', flow: 'variable-expense', tags: ['카페'] },
  '맥도날드': { category: 'food', flow: 'variable-expense', tags: ['패스트푸드'] },
  '버거킹': { category: 'food', flow: 'variable-expense', tags: ['패스트푸드'] },
  'CU': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  'GS25': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  '세븐일레븐': { category: 'food', flow: 'variable-expense', tags: ['편의점'] },
  '쿠팡': { category: 'shopping', flow: 'variable-expense', tags: ['온라인쇼핑'] },
  '네이버': { category: 'shopping', flow: 'variable-expense', tags: ['온라인쇼핑'] },
  '다이소': { category: 'shopping', flow: 'variable-expense', tags: ['생활용품'] },
  '올리브영': { category: 'shopping', flow: 'variable-expense', tags: ['뷰티'] },
  '넷플릭스': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '유튜브': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '멜론': { category: 'subscription', flow: 'fixed-expense', tags: ['구독'] },
  '카카오': { category: 'transport', flow: 'variable-expense', tags: ['택시'] },
  '택시': { category: 'transport', flow: 'variable-expense', tags: ['택시'] },
  'CGV': { category: 'culture', flow: 'variable-expense', tags: ['영화'] },
  '메가박스': { category: 'culture', flow: 'variable-expense', tags: ['영화'] },
  '약국': { category: 'medical', flow: 'variable-expense', tags: ['약국'] },
  '병원': { category: 'medical', flow: 'variable-expense', tags: ['병원'] },
}

const DESC_CATEGORY_MAP: Record<string, { category: string; flow: FlowType; tags: string[] }> = {
  '급여': { category: 'salary', flow: 'regular-income', tags: ['급여'] },
  '월세': { category: 'housing', flow: 'fixed-expense', tags: ['월세'] },
  '관리비': { category: 'housing', flow: 'fixed-expense', tags: ['관리비'] },
  '전기': { category: 'housing', flow: 'fixed-expense', tags: ['전기요금'] },
  '수도': { category: 'housing', flow: 'fixed-expense', tags: ['수도요금'] },
  '가스': { category: 'housing', flow: 'fixed-expense', tags: ['가스요금'] },
  '통신': { category: 'telecom', flow: 'fixed-expense', tags: ['통신비'] },
  'SK텔레콤': { category: 'telecom', flow: 'fixed-expense', tags: ['통신비'] },
  '국민연금': { category: 'insurance', flow: 'fixed-expense', tags: ['국민연금'] },
  '건강보험': { category: 'insurance', flow: 'fixed-expense', tags: ['건강보험'] },
  '적금': { category: 'investment', flow: 'fixed-expense', tags: ['적금'] },
  'ATM': { category: 'other', flow: 'variable-expense', tags: ['현금인출'] },
  '이자': { category: 'side-income', flow: 'irregular-income', tags: ['이자'] },
  '환급': { category: 'side-income', flow: 'irregular-income', tags: ['환급'] },
}

function classifyTransaction(tx: TransactionInput): MockAILabel {
  if (tx.storeName) {
    for (const [keyword, mapping] of Object.entries(STORE_CATEGORY_MAP)) {
      if (tx.storeName.includes(keyword)) {
        return { id: tx.id, ...mapping, confidence: 0.92 }
      }
    }
  }

  if (tx.description) {
    for (const [keyword, mapping] of Object.entries(DESC_CATEGORY_MAP)) {
      if (tx.description.includes(keyword)) {
        return { id: tx.id, ...mapping, confidence: 0.95 }
      }
    }
  }

  return {
    id: tx.id,
    flow: tx.amount > 0 ? 'irregular-income' : 'variable-expense',
    category: 'other',
    tags: [],
    confidence: 0.55,
  }
}

export function generateMockAILabels(transactions: TransactionInput[]): { labels: MockAILabel[] } {
  return {
    labels: transactions.map(classifyTransaction),
  }
}
```

- [ ] **Step 2: Update mock barrel export**

```typescript
// src/shared/mock/index.ts — append this line:
export { generateMockAILabels } from './ai-labels'
```

- [ ] **Step 3: Run existing mock tests to confirm no regression**

Run: `npx vitest run src/shared/mock/__tests__/mock-data.test.ts`
Expected: all existing tests PASS

- [ ] **Step 4: Commit**

```bash
git add src/shared/mock/ai-labels.ts src/shared/mock/index.ts
git commit -m "feat(mock): add mock AI label response generator"
```

---

### Task 4: AI Label Route Handler

**Files:**
- Create: `src/app/api/ai/label/route.ts`

- [ ] **Step 1: Create the route handler**

프롬프트 구성: 시스템 프롬프트 (분류 전문가 역할 + 규칙 + 카테고리 목록 + userCorrections) + 유저 프롬프트 (거래 JSON 배열). 고정비 감지 지시와 이상거래 플래그 지시를 시스템 프롬프트에 포함.

```typescript
// src/app/api/ai/label/route.ts
import { NextResponse } from 'next/server'
import { isMockMode, generateMockAILabels } from '@/shared/mock'
import { geminiGenerateContent } from '@/shared/api/gemini-client'
import { AILabelRequestSchema, AILabelResponseSchema } from '@/features/labeling/model/ai-label-types'

function buildSystemPrompt(categories: string[], userCorrections: { storeName: string; userCategory: string; userTags?: string[] }[]): string {
  const categoryList = categories.join(', ')

  const correctionsBlock = userCorrections.length > 0
    ? `\n사용자 수정 이력 (이 패턴을 우선 적용):\n${userCorrections.map((c) => `- "${c.storeName}" → 카테고리: ${c.userCategory}${c.userTags?.length ? `, 태그: ${c.userTags.join(', ')}` : ''}`).join('\n')}`
    : ''

  return `너는 한국 개인 금융 거래 분류 전문가다.

각 거래에 대해 3축을 분류해라:
1. 흐름(flow): fixed-expense | variable-expense | irregular-expense | regular-income | irregular-income
2. 카테고리: 주어진 카테고리 목록 중 하나 선택
3. 태그: 0~3개 자유 태그 제안 (한국어)

분류 규칙:
- 매달 같은 금액이 반복되면 fixed-expense 가능성 높음
  예: 매달 17,000원 "넷플릭스" → fixed-expense, subscription
- 가맹점명으로 용도 추론 (스타벅스→카페, CU/GS25→편의점→식비)
- 급여, 월세 등 정기적 큰 금액은 fixed-expense 또는 regular-income
- 거래 목록에서 금액이 비정상적으로 큰 건이 있으면 tags에 "이상거래"를 포함해라
  기준: 같은 카테고리 내 다른 거래 평균의 3배 이상
- confidence는 0~1 사이. 모호하면 낮게 (0.5~0.7)
${correctionsBlock}

사용 가능한 카테고리:
${categoryList}

JSON 배열로만 응답. 설명 없이. 형식:
[{"id":"거래ID","flow":"flow값","category":"카테고리","tags":["태그1"],"confidence":0.95}]`
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = AILabelRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 })
  }

  const { transactions, categories, userCorrections } = parsed.data

  if (isMockMode()) {
    const mockResult = generateMockAILabels(transactions)
    return NextResponse.json(mockResult)
  }

  try {
    const systemPrompt = buildSystemPrompt(categories, userCorrections)
    const userPrompt = JSON.stringify(
      transactions.map((t) => ({
        id: t.id,
        date: t.date,
        ...(t.storeName && { storeName: t.storeName }),
        ...(t.description && { description: t.description }),
        amount: t.amount,
        organization: t.organization,
      }))
    )

    const rawText = await geminiGenerateContent(systemPrompt, userPrompt)

    let labelsArray: unknown
    try {
      labelsArray = JSON.parse(rawText)
    } catch {
      return NextResponse.json({ error: 'AI returned invalid JSON' }, { status: 502 })
    }

    const responseData = Array.isArray(labelsArray) ? { labels: labelsArray } : labelsArray
    const validated = AILabelResponseSchema.safeParse(responseData)

    if (!validated.success) {
      return NextResponse.json({ error: 'AI response schema mismatch' }, { status: 502 })
    }

    return NextResponse.json(validated.data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

- [ ] **Step 2: Verify the route handler builds**

Run: `npx next build 2>&1 | head -20` (또는 `npm run build`)
Expected: 빌드 성공 (또는 기존 에러만 존재)

- [ ] **Step 3: Test mock mode with curl**

```bash
# dev server가 실행 중이어야 함
curl -s -X POST http://localhost:3000/api/ai/label \
  -H "Content-Type: application/json" \
  -d '{"transactions":[{"id":"test-1","date":"20260515","storeName":"스타벅스 강남점","amount":-5500,"organization":"신한카드"}],"categories":["food","cafe"],"userCorrections":[]}' | jq .
```

Expected: `{"labels":[{"id":"test-1","flow":"variable-expense","category":"cafe","tags":["카페"],"confidence":0.92}]}`

Note: 인증 미들웨어가 /api/ai 경로를 막을 수 있음. 그 경우 미들웨어 설정에서 /api/ai 경로를 허용 목록에 추가하거나, 브라우저에서 로그인 후 테스트.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/ai/label/route.ts
git commit -m "feat(api): add POST /api/ai/label route handler with Gemini prompt"
```

---

### Task 5: Auto-labeling Orchestration Store

**Files:**
- Create: `src/features/labeling/model/labeling-store.ts`
- Test: `src/features/labeling/model/__tests__/labeling-store.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// src/features/labeling/model/__tests__/labeling-store.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useLabelingStore } from '../labeling-store'
import { useLabelStore } from '../label-store'
import { useCategoryStore } from '../category-store'

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

describe('useLabelingStore', () => {
  beforeEach(() => {
    useLabelingStore.getState().reset()
    useLabelStore.getState().clearAll()
    fetchMock.mockReset()
  })

  it('starts in idle status', () => {
    expect(useLabelingStore.getState().status).toBe('idle')
  })

  it('batches transactions into chunks of 25', () => {
    const ids = Array.from({ length: 60 }, (_, i) => `tx-${i}`)
    const batches = useLabelingStore.getState().createBatches(ids, 25)
    expect(batches).toHaveLength(3)
    expect(batches[0]).toHaveLength(25)
    expect(batches[1]).toHaveLength(25)
    expect(batches[2]).toHaveLength(10)
  })

  it('runs auto-label and stores results', async () => {
    const transactions = [
      { id: 'tx-1', date: '20260515', domain: 'card' as const, storeName: '스타벅스', amount: -5500, organization: '0306', organizationName: '신한카드' },
    ]

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        labels: [
          { id: 'tx-1', flow: 'variable-expense', category: 'cafe', tags: ['카페'], confidence: 0.95 },
        ],
      }),
    })

    await useLabelingStore.getState().autoLabel(transactions)

    expect(useLabelingStore.getState().status).toBe('done')
    expect(useLabelStore.getState().labels['tx-1']).toBeDefined()
    expect(useLabelStore.getState().labels['tx-1'].category).toBe('cafe')
    expect(useLabelStore.getState().labels['tx-1'].source).toBe('ai')
  })

  it('skips already-labeled transactions', async () => {
    useLabelStore.getState().setLabel('tx-1', {
      flow: 'variable-expense', category: 'food', tags: [], confidence: 1, source: 'user',
    })

    const transactions = [
      { id: 'tx-1', date: '20260515', domain: 'card' as const, storeName: '스타벅스', amount: -5500, organization: '0306', organizationName: '신한카드' },
      { id: 'tx-2', date: '20260515', domain: 'card' as const, storeName: '맥도날드', amount: -8000, organization: '0306', organizationName: '신한카드' },
    ]

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        labels: [
          { id: 'tx-2', flow: 'variable-expense', category: 'food', tags: ['패스트푸드'], confidence: 0.9 },
        ],
      }),
    })

    await useLabelingStore.getState().autoLabel(transactions)

    expect(useLabelStore.getState().labels['tx-1'].source).toBe('user')
    expect(useLabelStore.getState().labels['tx-2'].source).toBe('ai')
  })

  it('sets error status on API failure', async () => {
    const transactions = [
      { id: 'tx-1', date: '20260515', domain: 'card' as const, storeName: '스타벅스', amount: -5500, organization: '0306', organizationName: '신한카드' },
    ]

    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'API error' }),
    })

    await useLabelingStore.getState().autoLabel(transactions)

    expect(useLabelingStore.getState().status).toBe('error')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/labeling/model/__tests__/labeling-store.test.ts`
Expected: FAIL — module `../labeling-store` not found

- [ ] **Step 3: Write the implementation**

```typescript
// src/features/labeling/model/labeling-store.ts
import { create } from 'zustand'
import { useLabelStore } from './label-store'
import { useCategoryStore } from './category-store'
import type { TransactionLabel } from './types'

type LabelingStatus = 'idle' | 'labeling' | 'done' | 'error'

type TransactionInput = {
  id: string
  date: string
  domain: 'bank' | 'card'
  storeName?: string
  description?: string
  amount: number
  organization: string
  organizationName: string
}

type LabelingState = {
  status: LabelingStatus
  progress: { completed: number; total: number }
  error: string | null

  createBatches: <T>(items: T[], size: number) => T[][]
  autoLabel: (transactions: TransactionInput[]) => Promise<void>
  reset: () => void
}

const BATCH_SIZE = 25

export const useLabelingStore = create<LabelingState>((set, get) => ({
  status: 'idle',
  progress: { completed: 0, total: 0 },
  error: null,

  createBatches: <T>(items: T[], size: number): T[][] => {
    const batches: T[][] = []
    for (let i = 0; i < items.length; i += size) {
      batches.push(items.slice(i, i + size))
    }
    return batches
  },

  autoLabel: async (transactions) => {
    const labelStore = useLabelStore.getState()
    const categoryStore = useCategoryStore.getState()

    const unlabeledIds = new Set(labelStore.getUnlabeledIds(transactions.map((t) => t.id)))
    const unlabeled = transactions.filter((t) => unlabeledIds.has(t.id))

    if (unlabeled.length === 0) {
      set({ status: 'done', progress: { completed: 0, total: 0 } })
      return
    }

    set({ status: 'labeling', progress: { completed: 0, total: unlabeled.length }, error: null })

    const categories = categoryStore.categories.map((c) => c.id)
    const { userCorrections } = useLabelStore.getState()
    const batches = get().createBatches(unlabeled, BATCH_SIZE)

    let completed = 0

    for (const batch of batches) {
      try {
        const requestBody = {
          transactions: batch.map((t) => ({
            id: t.id,
            date: t.date,
            ...(t.storeName && { storeName: t.storeName }),
            ...(t.description && { description: t.description }),
            amount: t.amount,
            organization: t.organizationName,
          })),
          categories,
          userCorrections,
        }

        const res = await fetch('/api/ai/label', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        })

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: 'Unknown error' }))
          set({ status: 'error', error: errData.error ?? `HTTP ${res.status}` })
          return
        }

        const data = await res.json()
        const newLabels: Record<string, TransactionLabel> = {}

        for (const item of data.labels ?? []) {
          newLabels[item.id] = {
            flow: item.flow,
            category: item.category,
            tags: item.tags,
            confidence: item.confidence,
            source: 'ai',
          }
        }

        useLabelStore.getState().bulkSetLabels(newLabels)
        completed += batch.length
        set({ progress: { completed, total: unlabeled.length } })
      } catch (err) {
        set({
          status: 'error',
          error: err instanceof Error ? err.message : 'Labeling failed',
        })
        return
      }
    }

    set({ status: 'done' })
  },

  reset: () => set({ status: 'idle', progress: { completed: 0, total: 0 }, error: null }),
}))
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/features/labeling/model/__tests__/labeling-store.test.ts`
Expected: 5 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/features/labeling/model/labeling-store.ts src/features/labeling/model/__tests__/labeling-store.test.ts
git commit -m "feat(labeling): add auto-labeling orchestration store with batching"
```

---

### Task 6: Label Editor UI

**Files:**
- Create: `src/features/labeling/ui/label-editor.tsx`

- [ ] **Step 1: Create the label editor component**

라벨 편집 팝업: 거래를 클릭하면 표시. FlowType 선택, 카테고리 선택, 태그 입력. 저장 시 `correctLabel` 호출하여 `source: 'user'` + userCorrections 축적.

```typescript
// src/features/labeling/ui/label-editor.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import { FLOW_LABELS, type FlowType, DEFAULT_CATEGORIES } from '../model/types'
import { useLabelStore } from '../model/label-store'
import { useCategoryStore } from '../model/category-store'

type LabelEditorProps = {
  transactionId: string
  storeName: string
  onClose: () => void
}

export function LabelEditor({ transactionId, storeName, onClose }: LabelEditorProps) {
  const label = useLabelStore((s) => s.labels[transactionId])
  const correctLabel = useLabelStore((s) => s.correctLabel)
  const setLabel = useLabelStore((s) => s.setLabel)
  const categories = useCategoryStore((s) => s.categories)

  const [flow, setFlow] = useState<FlowType>(label?.flow ?? 'variable-expense')
  const [category, setCategory] = useState(label?.category ?? 'other')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(label?.tags ?? [])

  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const handleAddTag = () => {
    const trimmed = tagInput.trim()
    if (trimmed && !tags.includes(trimmed) && tags.length < 3) {
      setTags([...tags, trimmed])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSave = () => {
    if (label) {
      correctLabel(transactionId, storeName, { flow, category, tags })
    } else {
      setLabel(transactionId, {
        flow,
        category,
        tags,
        confidence: 1,
        source: 'user',
      })
    }
    onClose()
  }

  const flowEntries = Object.entries(FLOW_LABELS) as [FlowType, string][]

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-1 z-50 w-64 rounded-[14px] bg-[rgba(30,30,40,0.95)] backdrop-blur-[40px] border-[0.5px] border-[rgba(255,255,255,0.12)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] p-3.5"
    >
      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">흐름</div>
      <div className="flex flex-wrap gap-1 mb-3">
        {flowEntries.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFlow(key)}
            className={`text-[10px] px-2 py-1 rounded-md border-[0.5px] transition-colors ${
              flow === key
                ? 'bg-[rgba(255,255,255,0.15)] border-[rgba(255,255,255,0.3)] text-white'
                : 'bg-transparent border-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.06)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">카테고리</div>
      <div className="flex flex-wrap gap-1 mb-3 max-h-24 overflow-y-auto">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`text-[10px] px-2 py-1 rounded-md border-[0.5px] transition-colors ${
              category === cat.id
                ? 'bg-[rgba(255,255,255,0.15)] border-[rgba(255,255,255,0.3)] text-white'
                : 'bg-transparent border-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.06)]'
            }`}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      <div className="text-[11px] font-semibold text-[var(--color-txt-secondary)] mb-2">태그 (최대 3개)</div>
      <div className="flex flex-wrap gap-1 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.85)]"
          >
            {tag}
            <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-white">
              ×
            </button>
          </span>
        ))}
      </div>
      {tags.length < 3 && (
        <div className="flex gap-1 mb-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
            placeholder="태그 입력"
            className="flex-1 text-[11px] px-2 py-1 rounded-md bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.1)] text-white placeholder:text-[rgba(255,255,255,0.3)] outline-none focus:border-[rgba(255,255,255,0.25)]"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="text-[10px] px-2 py-1 rounded-md bg-[rgba(255,255,255,0.08)] text-[var(--color-txt-secondary)] hover:bg-[rgba(255,255,255,0.12)]"
          >
            추가
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="w-full text-[11px] font-semibold py-1.5 rounded-lg bg-[rgba(100,160,255,0.2)] border-[0.5px] border-[rgba(100,160,255,0.3)] text-[rgba(140,190,255,0.95)] hover:bg-[rgba(100,160,255,0.3)] transition-colors"
      >
        저장
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit 2>&1 | grep label-editor || echo "OK"`
Expected: No errors (or pre-existing only)

- [ ] **Step 3: Commit**

```bash
git add src/features/labeling/ui/label-editor.tsx
git commit -m "feat(labeling): add label editor popup component"
```

---

### Task 7: Review Badge Component

**Files:**
- Create: `src/features/labeling/ui/review-badge.tsx`

- [ ] **Step 1: Create the review badge**

리뷰 대기 건수를 표시하는 작은 배지. confidence < 0.7인 AI 라벨 수를 보여준다.

```typescript
// src/features/labeling/ui/review-badge.tsx
'use client'

import { useLabelStore } from '../model/label-store'

type ReviewBadgeProps = {
  className?: string
}

export function ReviewBadge({ className }: ReviewBadgeProps) {
  const reviewCount = useLabelStore((s) => s.getReviewQueue().length)

  if (reviewCount === 0) return null

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[rgba(251,191,36,0.15)] border-[0.5px] border-[rgba(251,191,36,0.3)] text-[rgba(251,191,36,0.9)] ${className ?? ''}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[rgba(251,191,36,0.8)]" />
      리뷰 대기 {reviewCount}건
    </span>
  )
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit 2>&1 | grep review-badge || echo "OK"`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/features/labeling/ui/review-badge.tsx
git commit -m "feat(labeling): add review badge component for low-confidence labels"
```

---

### Task 8: Barrel Exports + Dashboard Integration

**Files:**
- Modify: `src/features/labeling/index.ts`
- Modify: `src/shared/ui/transaction-row.tsx`:39-44 (reviewPending prop)
- Modify: `src/app/page.tsx` (auto-labeling trigger, label editor, review badge, 재분류 button)

- [ ] **Step 1: Update labeling barrel export**

```typescript
// src/features/labeling/index.ts — full file
export type { FlowType, TransactionLabel, CategoryConfig } from './model/types'
export { FLOW_LABELS, DEFAULT_CATEGORIES } from './model/types'
export { useCategoryStore } from './model/category-store'
export { useLabelStore, type UserCorrection } from './model/label-store'
export { useLabelingStore } from './model/labeling-store'
export { migrateTagToLabel, migrateAllTags } from './model/migration'
export type { AILabelRequest, AILabelResponse, AILabelItem } from './model/ai-label-types'
export { AILabelRequestSchema, AILabelResponseSchema } from './model/ai-label-types'
export { LabelEditor } from './ui/label-editor'
export { ReviewBadge } from './ui/review-badge'
```

- [ ] **Step 2: Add reviewPending prop to TransactionRow**

`src/shared/ui/transaction-row.tsx` 변경: `TransactionRowData`에 `reviewPending` boolean 추가. true일 때 라벨 옆에 노란 점 표시.

```typescript
// TransactionRowData에 추가:
export type TransactionRowData = {
  id: string
  name: string
  meta: string
  amount: number
  dotColor: string
  tagCategory?: string
  tagLabel?: string
  reviewPending?: boolean  // 추가
}

// 라벨 span 옆에 리뷰 표시 추가 (line ~53 근처, 기존 tagLabel span에):
// 기존 태그 라벨 표시하는 <span> 안에, reviewPending이면 노란 border로 변경
```

구체적인 변경: `data.tagCategory && data.tagLabel`로 표시되는 `<span>`의 className에 reviewPending 조건부 스타일 추가:

```
bg-[var(--color-tag-bg)] → reviewPending ? 'bg-[rgba(251,191,36,0.12)]' : 'bg-[var(--color-tag-bg)]'
border-[var(--color-tag-border)] → reviewPending ? 'border-[rgba(251,191,36,0.3)]' : 'border-[var(--color-tag-border)]'
```

이 변경은 4군데 있는 tag label span 중 onTagClick이 있는 2개에 적용 (line 53, 64).

- [ ] **Step 3: Integrate auto-labeling into dashboard page**

`src/app/page.tsx` 변경사항:

1. Import 추가:
```typescript
import { useLabelingStore, LabelEditor, ReviewBadge } from '@/features/labeling'
```

2. 상태 추가:
```typescript
const [editingTxId, setEditingTxId] = useState<string | null>(null)
const { status: labelingStatus, autoLabel } = useLabelingStore()
```

3. 자동 라벨링 useEffect 추가 (기존 mock label loading useEffect 다음):
```typescript
useEffect(() => {
  if (isMockMode()) return  // mock 모드에서는 generateMockLabels가 이미 처리
  if (transactions.length === 0) return
  if (labelingStatus !== 'idle') return
  autoLabel(transactions)
}, [transactions.length, labelingStatus, autoLabel])
```

4. `displayRows` 생성 시 `reviewPending` 추가:
```typescript
const reviewIds = new Set(labelStore.getReviewQueue())
// displayRows 매핑에서:
row.reviewPending = reviewIds.has(tx.id)
```

5. `TransactionRow`에 `onTagClick` 추가하여 LabelEditor 열기:
```typescript
<TransactionRow
  key={tx.id}
  data={tx}
  checked={checkedIds.has(tx.id)}
  onCheckedChange={(checked) => toggleChecked(tx.id, checked)}
  onTagClick={() => setEditingTxId(tx.id)}
  tagSlot={
    editingTxId === tx.id ? (
      <LabelEditor
        transactionId={tx.id}
        storeName={
          filteredTransactions.find((t) => t.id === tx.id)?.storeName ??
          filteredTransactions.find((t) => t.id === tx.id)?.description ?? ''
        }
        onClose={() => setEditingTxId(null)}
      />
    ) : undefined
  }
/>
```

6. 재분류 버튼 + ReviewBadge 추가 (거래 헤더 영역, SegmentedControl 옆):
```typescript
<div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
  <SegmentedControl ... />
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
      className="text-[11px] font-medium text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)] px-2.5 py-1 rounded-lg bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] transition-colors disabled:opacity-50"
    >
      {labelingStatus === 'labeling' ? '분류 중...' : '재분류'}
    </button>
  </div>
</div>
```

- [ ] **Step 4: Run build to verify everything compiles**

Run: `npm run build`
Expected: 빌드 성공

- [ ] **Step 5: Run all tests**

Run: `npm run test`
Expected: 모든 테스트 PASS

- [ ] **Step 6: Commit**

```bash
git add src/features/labeling/index.ts src/shared/ui/transaction-row.tsx src/app/page.tsx
git commit -m "feat: integrate AI auto-labeling into dashboard with label editor and review badge"
```

---

### Task 9: Final Verification

- [ ] **Step 1: Run full test suite**

Run: `npm run test`
Expected: 모든 테스트 PASS (기존 + 신규 포함)

- [ ] **Step 2: Run lint**

Run: `npm run lint:fix`
Expected: 에러 없음 (기존 경고만)

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: 빌드 성공

- [ ] **Step 4: Browser 테스트**

Dev server 실행 (`npm run dev`) 후 브라우저에서:

1. 대시보드 로드 → 거래내역 표시 확인
2. 각 거래 행의 라벨이 자동으로 표시되는지 확인
3. 라벨 클릭 → LabelEditor 팝업 열림 확인
4. 흐름/카테고리/태그 변경 → 저장 → 라벨 업데이트 확인
5. "재분류" 버튼 클릭 → `source: 'user'` 라벨은 유지되는지 확인
6. confidence < 0.7인 라벨에 노란 border 표시 확인
7. ReviewBadge에 리뷰 대기 건수 표시 확인

- [ ] **Step 5: Commit (if any fixes needed)**

```bash
git add -A
git commit -m "fix: final adjustments from browser testing"
```

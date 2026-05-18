# Be Rich v2 — AI 금융 어드바이저 & 커스텀 대시보드 설계

## 프로젝트 비전 — "나만의 AI 재무설계사"

**핵심 컨셉**: 사용자가 하는 일을 최소화하고, AI가 재무를 관리해주는 앱.

### 사용자 경험 플로우

```
1. 데이터 수집 — 자동
   Codef API로 은행/카드/증권/보험 거래를 크롤링.
   사용자 개입 없음. 연결만 하면 끝.

2. 거래 분류 — 거의 자동
   AI(Gemini Flash)가 모든 거래를 자동 라벨링.
   분류 못 하는 건 → "미분류"로 잡고 소비에 포함.
   사용자가 원하면 직접 분류 가능 (유일하게 사용자 리소스가 드는 지점).
   하지만 직접 분류하지 않아도 앱은 정상 동작.

3. 목표 설정 — 1회성
   프로필 페이지에서 나의 상태와 목표를 입력.
   투자 스타일, 월 저축 목표, 카테고리별 예산, 메모.
   한번 설정하면 바꿀 때까지 유지.

4. 시각화 — 자동
   대시보드에서 소비/투자/저축을 그래프로 보여줌.
   목표 대비 현재 상태를 한눈에 파악.

5. AI 조언 — 자동, 매일
   정해진 시간에 AI(Claude)가 캐시플로우를 점검.
   목표 기반으로 점수 산출, 경고, 제안을 푸시 알림으로 전달.
   궁금한 건 AI 채팅으로 질문.
```

### 설계 원칙

- **사용자 리소스 최소화**: 앱이 알아서 수집 → 분류 → 분석 → 조언. 사용자는 보기만 하면 됨.
- **미분류도 OK**: 라벨링을 안 해도 "미분류" 카테고리로 소비에 잡힘. 앱 사용에 장애 없음.
- **AI 주도**: 재무 조언은 AI가 하고, 사용자는 목표만 설정. "나만의 재무설계사"가 매일 체크하고 알려주고 가이드.
- **프로필 = 컨텍스트**: 사용자의 재무 목표·상태·스타일이 AI의 모든 판단 기준. 프로필이 곧 AI의 컨텍스트.

---

## 개요

Be Rich v1(금융 데이터 조회 + 수동 태깅)을 AI 기반 자동 라벨링, 커스텀 대시보드 빌더, 금융 어드바이저로 확장한다. Gemini Flash로 거래를 자동 분류하고, Claude로 매일 캐시플로우를 점검·제안하며, 사용자가 원하는 대로 대시보드를 구성할 수 있게 한다.

## 기술 스택 (v1 대비 추가)

| 영역 | 기술 |
|------|------|
| AI 라벨링 | Gemini Flash API (Google AI Studio) |
| AI 어드바이저 | Claude API (Anthropic) |
| 푸시 알림 | Web Push API + VAPID + Service Worker |
| 스케줄러 | Vercel Cron |
| 차트 | 순수 CSS/SVG (라이브러리 없음) |

## 아키텍처 — v1 확장

```
src/
├── app/
│   ├── api/
│   │   ├── ai/
│   │   │   ├── label/route.ts        # Gemini 라벨링 엔드포인트
│   │   │   ├── advisor/
│   │   │   │   ├── check/route.ts    # Cron 점검 엔드포인트
│   │   │   │   └── chat/route.ts     # AI 채팅 (SSE 스트리밍)
│   │   │   └── push/route.ts         # 푸시 구독 관리
│   │   └── codef/                    # (기존 유지)
│   ├── profile/page.tsx              # 사용자 프로필 페이지
│   └── page.tsx                      # 대시보드 (커스텀 빌더로 교체)
├── features/
│   ├── labeling/                     # AI 라벨링 feature
│   │   ├── model/label-store.ts      # 3축 라벨 스토어
│   │   ├── model/category-store.ts   # 카테고리 설정 스토어
│   │   └── ui/label-editor.tsx       # 라벨 편집 UI
│   ├── dashboard-builder/            # 커스텀 대시보드 feature
│   │   ├── model/layout-store.ts     # 위젯 배치 스토어
│   │   ├── model/widget-registry.ts  # 위젯 타입 레지스트리
│   │   ├── ui/widget-canvas.tsx      # 위젯 캔버스 (그리드)
│   │   ├── ui/widget-picker.tsx      # 위젯 추가 UI
│   │   └── ui/widgets/              # 개별 위젯 컴포넌트
│   ├── advisor/                      # AI 어드바이저 feature
│   │   ├── model/advisor-store.ts    # 리포트/점수 스토어
│   │   ├── model/profile-store.ts    # 사용자 프로필 스토어
│   │   ├── model/chat-store.ts       # 채팅 이력 스토어
│   │   ├── ui/score-card.tsx         # 금융 점수 위젯
│   │   ├── ui/grass-chart.tsx        # 잔디밭 위젯
│   │   ├── ui/daily-report.tsx       # 데일리 리포트 위젯
│   │   └── ui/chat-panel.tsx         # AI 채팅 위젯
│   └── (기존 features 유지)
├── shared/
│   ├── api/
│   │   ├── gemini-client.ts          # Gemini API 클라이언트
│   │   └── claude-client.ts          # Claude API 클라이언트
│   ├── mock/
│   │   ├── data.ts                   # 3개월치 mock 데이터
│   │   ├── generator.ts             # 데이터 생성 로직
│   │   └── index.ts
│   └── (기존 shared 유지)
└── public/sw.js                      # 웹 푸시 Service Worker
```

---

## 서브 프로젝트 구성

이 스펙은 4개 서브 프로젝트로 나뉘며, 순서대로 구현한다.

### Sub-1: Mock 데이터 + 멀티 라벨 시스템
### Sub-2: AI 자동 라벨링 (Gemini Flash)
### Sub-3: 커스텀 대시보드 빌더
### Sub-4: AI 금융 어드바이저 (Claude)

---

## Sub-1: Mock 데이터 + 멀티 라벨 시스템

### 3축 라벨 데이터 모델

거래 1건에 3개 축의 라벨이 붙는다:

```typescript
type TransactionLabel = {
  flow: FlowType
  category: string          // CategoryConfig.id
  tags: string[]
  confidence: number        // 0~1, AI 확신도
  source: 'ai' | 'user' | 'mixed'
}
```

#### FlowType — 고정 enum (캐시플로우 축)

| 값 | 한글 | 예시 |
|----|------|------|
| `fixed-expense` | 고정비 | 월세, 보험료, 구독 |
| `variable-expense` | 변동비 | 식비, 교통, 쇼핑 |
| `irregular-expense` | 비정기지출 | 경조사, 수리비 |
| `regular-income` | 정기수입 | 급여 |
| `irregular-income` | 비정기수입 | 보너스, 이자, 환급 |

FlowType은 재무 분석의 기본 축이므로 사용자 수정 불가.

#### CategoryConfig — 기본값 + 사용자 확장

```typescript
type CategoryConfig = {
  id: string           // 'food', 'cafe', 'pet' (사용자 생성)
  label: string        // '식비', '반려동물'
  icon?: string        // 이모지
  isDefault: boolean   // 기본 제공 vs 사용자 생성
}
```

기본 카테고리 (15종):

| id | label | 성격 |
|----|-------|------|
| `food` | 식비 | 지출 |
| `cafe` | 카페 | 지출 |
| `transport` | 교통 | 지출 |
| `housing` | 주거 | 지출 |
| `telecom` | 통신 | 지출 |
| `subscription` | 구독 | 지출 |
| `medical` | 의료 | 지출 |
| `shopping` | 쇼핑 | 지출 |
| `culture` | 문화/여가 | 지출 |
| `education` | 교육 | 지출 |
| `insurance` | 보험 | 지출 |
| `salary` | 급여 | 수입 |
| `side-income` | 부수입 | 수입 |
| `investment` | 투자 | 수입/지출 |
| `other` | 기타 | 기타 |

사용자는 커스텀 카테고리를 추가할 수 있다 (예: `pet`/반려동물, `baby`/육아). 카테고리 목록은 `category-store`에 저장되며, AI 프롬프트에 현재 카테고리 목록을 전달한다.

#### Tags — 자유 문자열 배열

- 거래당 0~5개
- 자유 입력 (예: 데이트, 출장, 여행-제주, 회식)
- AI가 0~3개 제안, 사용자가 추가/삭제 가능

#### confidence & source

- `confidence`: AI 분류 확신도. 0.7 미만이면 "리뷰 대기" 위젯에 노출
- `source`: `'ai'` (AI 자동), `'user'` (사용자 수정), `'mixed'` (AI 분류 후 사용자가 일부 수정)
- `source: 'user'`인 거래는 AI 재분류 시 건너뜀

### 기존 태그 시스템 마이그레이션

v1의 `TagEntry = { category: TagCategory, label: string }` (단일 태그)를 v2 `TransactionLabel` (3축)으로 마이그레이션:
- v1 `category` → v2 `category` 매핑 (food→food, transport→transport 등)
- v1 `label` → v2 `tags` 배열의 첫 항목
- `flow`는 `'variable-expense'` 기본값 (AI 재분류 시 보정)
- `confidence: 0`, `source: 'user'` (사용자가 직접 붙인 것이므로)

### Mock 데이터

환경변수 `NEXT_PUBLIC_USE_MOCK=true`일 때 Route Handler가 Codef 대신 mock 데이터 반환.

**시나리오: 직장인 3개월 (최근 3개월)**

| 도메인 | 내용 | 월 건수 |
|--------|------|---------|
| 은행 | 계좌 2개 (급여통장 + 저축통장), 급여 이체, 월세, 공과금, ATM | 월 15건 |
| 카드 | 카드 1장, 식비/카페/교통/쇼핑/구독/의료 | 월 70건 |
| 증권 | 계좌 1개, 평가금액 800만원, 수익률 +5.2% | 1건 |
| 보험 | 실비보험 + 종신보험 | 2건 |

총 약 260건 거래. 각 거래에 3축 라벨이 미리 붙어있다.

Mock 데이터 금액 기준:
- 급여: 월 300만원
- 월세: 50만원 (고정비)
- 구독: 넷플릭스 17,000원, 유튜브 프리미엄 14,900원, 스포티파이 10,900원
- 식비: 회당 8,000~25,000원
- 카페: 회당 4,500~7,000원
- 교통: 지하철 1,400원, 택시 8,000~15,000원
- 쇼핑: 회당 15,000~80,000원

---

## Sub-2: AI 자동 라벨링 (Gemini Flash)

### 라벨링 플로우

```
거래 데이터 fetch 완료
  → 라벨 없는 거래 필터링 (source !== 'user')
  → 20~30건씩 배치
  → POST /api/ai/label
  → Gemini Flash API 호출
  → JSON 응답 파싱 → 라벨 저장
  → confidence < 0.7 → "리뷰 대기" 표시
```

### API Route Handler

`POST /api/ai/label`

요청:
```json
{
  "transactions": [
    { "id": "card-xxx", "date": "20260515", "storeName": "스타벅스 강남점", "amount": -5500, "organization": "신한카드" },
    { "id": "bank-xxx", "date": "20260501", "description": "급여", "amount": 3000000, "organization": "국민은행" }
  ],
  "categories": ["food", "cafe", "transport", ...],
  "userCorrections": [
    { "storeName": "스타벅스", "userCategory": "cafe", "userTags": ["데이트"] }
  ]
}
```

응답:
```json
{
  "labels": [
    { "id": "card-xxx", "flow": "variable-expense", "category": "cafe", "tags": ["카페"], "confidence": 0.95 },
    { "id": "bank-xxx", "flow": "regular-income", "category": "salary", "tags": ["급여"], "confidence": 0.99 }
  ]
}
```

### Gemini 프롬프트 전략

```
시스템 프롬프트:
너는 한국 개인 금융 거래 분류 전문가다.

각 거래에 대해 3축을 분류해라:
1. 흐름(flow): fixed-expense | variable-expense | irregular-expense | regular-income | irregular-income
2. 카테고리: 주어진 카테고리 목록 중 하나 선택
3. 태그: 0~3개 자유 태그 제안

분류 규칙:
- 매달 같은 금액이 반복되면 fixed-expense 가능성 높음
- 가맹점명으로 용도 추론 (스타벅스→카페, CU/GS25→편의점→식비)
- confidence는 0~1 사이. 모호하면 낮게.

사용자 수정 이력 참고:
{userCorrections}

사용 가능한 카테고리:
{categories}

JSON 배열로만 응답. 설명 없이.
```

### 자동 고정비 감지

AI 프롬프트에 추가 지시:
```
매달 동일 금액이 반복되는 거래 패턴이 보이면 flow를 "fixed-expense"로 분류해라.
예: 매달 17,000원 "넷플릭스" → fixed-expense, subscription
```

### 이상 거래 플래그

AI 프롬프트에 추가 지시:
```
거래 목록에서 금액이 비정상적으로 큰 건이 있으면 tags에 "이상거래"를 포함해라.
기준: 같은 카테고리 평균의 3배 이상
```

### 사용자 피드백 루프

사용자가 라벨을 수정하면:
1. `source`를 `'user'`로 변경
2. 수정 이력을 `userCorrections`에 축적 (가맹점명 → 사용자 지정 카테고리/태그)
3. 다음 라벨링 배치 시 `userCorrections`를 프롬프트에 포함 → in-context learning

### 라벨링 타이밍

- 데이터 fetch 완료 직후 자동 실행 (백그라운드)
- "재분류" 버튼으로 수동 트리거 가능
- `source: 'user'`인 거래는 재분류 대상에서 제외

### Gemini 클라이언트

`src/shared/api/gemini-client.ts`

```typescript
// 서버사이드 전용
// 환경변수: GEMINI_API_KEY
// 모델: gemini-2.0-flash
// 엔드포인트: https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent
```

---

## Sub-3: 커스텀 대시보드 빌더

### 그리드 시스템 — 하이브리드 블록

세로 흐름 기반 + 위젯별 너비 선택:

| 너비 옵션 | CSS flex-basis | 용도 |
|-----------|---------------|------|
| `quarter` | `calc(25% - gap)` | 요약 카드 |
| `third` | `calc(33.33% - gap)` | 금융 점수, 소형 차트 |
| `half` | `calc(50% - gap)` | 차트, 리포트 |
| `two-thirds` | `calc(66.66% - gap)` | 잔디밭 |
| `full` | `100%` | 히어로, 거래 테이블, AI 채팅 |

모바일에서는 flex-wrap으로 자동 세로 스택. 드래그로 위젯 순서 변경 (기존 DraggableWidget 재활용).

### 위젯 레지스트리

```typescript
type WidgetConfig = {
  id: string                    // 인스턴스 ID (uuid)
  type: WidgetType              // 프리셋 타입
  width: WidgetWidth            // 'quarter' | 'third' | 'half' | 'two-thirds' | 'full'
  filters?: {                   // 하이브리드: 위젯별 필터 커스텀
    period?: 'this-month' | 'last-month' | '3-months' | '6-months' | 'custom'
    categories?: string[]
    flows?: FlowType[]
    tags?: string[]
  }
}

type WidgetType =
  | 'hero'              // 자산 총액
  | 'domain-summary'    // 도메인 요약 카드 (은행/증권/보험/카드)
  | 'flow-donut'        // 고정비 vs 변동비 도넛
  | 'category-bar'      // 카테고리 TOP5 바차트
  | 'cashflow-line'     // 월별 캐시플로우 라인
  | 'score'             // 금융 점수
  | 'grass'             // 잔디밭 90일
  | 'daily-report'      // AI 데일리 리포트
  | 'ai-chat'           // AI 채팅
  | 'transactions'      // 거래내역 테이블
  | 'review-queue'      // 리뷰 대기 (confidence 낮은 거래)
  | 'savings-progress'  // 저축 목표 진행률
```

### 프리셋 위젯 12종

**자산 (2종):**
- `hero` — 전 도메인 합산 자산 총액 + 전월 대비 증감. 기본 너비: full
- `domain-summary` — 은행/증권/보험/카드 개별 잔액. 기본 너비: full (내부 4칸 그리드)

**지출 분석 (3종):**
- `flow-donut` — 고정비/변동비/비정기 비율 도넛 차트. 기본 너비: half
- `category-bar` — 카테고리별 지출 TOP5 수평 바. 기본 너비: half
- `cashflow-line` — 월별 수입 vs 지출 라인 차트. 기본 너비: half

**AI 어드바이저 (5종):**
- `score` — 오늘의 금융 점수 (0~100) + 색상. 기본 너비: third
- `grass` — 90일 잔디밭 (GitHub 스타일). 기본 너비: two-thirds
- `daily-report` — 오늘의 점검 결과 요약. 기본 너비: half
- `ai-chat` — AI 채팅 패널. 기본 너비: full, 세로 확장 (min-height 넉넉히)
- `savings-progress` — 저축 목표 진행률 바. 기본 너비: third

**거래 (2종):**
- `transactions` — 거래내역 테이블 + 3축 라벨 표시 + 필터. 기본 너비: full
- `review-queue` — AI confidence < 0.7인 거래 목록, 라벨 확인/수정 UI. 기본 너비: half

### 위젯 추가 UI

대시보드 하단 또는 플로팅 버튼 "＋ 위젯 추가" → 위젯 타입 목록 표시 → 선택 → 기본 설정으로 추가 → 드래그로 위치 조정, 너비 변경.

### 위젯 설정 모달

각 위젯 우측 상단 ⚙️ 아이콘 → 모달:
- 너비 변경 (1/4, 1/3, 1/2, 2/3, 전체)
- 필터 설정 (기간, 카테고리, 흐름, 태그)
- 삭제

### 레이아웃 저장

`layout-store` (Zustand persist, `be-rich-layout`):
```typescript
type LayoutState = {
  widgets: WidgetConfig[]     // 순서 = 배치 순서
  addWidget: (type: WidgetType) => void
  removeWidget: (id: string) => void
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void
  moveWidget: (from: number, to: number) => void
  resetToDefault: () => void
}
```

기본 레이아웃 (첫 진입 시):
```
hero (full) → domain-summary (full) → flow-donut (half) + category-bar (half)
→ cashflow-line (full) → score (third) + grass (two-thirds)
→ daily-report (half) + savings-progress (third) → transactions (full)
```

---

## Sub-4: AI 금융 어드바이저 (Claude)

### 사용자 프로필

`/profile` 페이지. `profile-store` (Zustand persist, `be-rich-profile`):

```typescript
type UserProfile = {
  investmentStyle: 'conservative' | 'balanced' | 'aggressive'
  investmentNote: string        // 자유 텍스트 ("배당주 위주로 장기 투자")
  savingsGoalMonthly: number    // 월 저축 목표 (원)
  budgets: Record<string, number>  // 카테고리별 월 예산 { food: 300000, cafe: 50000, ... }
  memo: string                  // 한 줄 메모 ("올해 비상금 1000만원")
}
```

### 스케줄링 — Vercel Cron

`vercel.json`:
```json
{
  "crons": [
    { "path": "/api/ai/advisor/check", "schedule": "0 23 * * *" },
    { "path": "/api/ai/advisor/check", "schedule": "0 12 * * *" },
    { "path": "/api/ai/advisor/check?type=weekly", "schedule": "0 12 * * 0" },
    { "path": "/api/ai/advisor/check?type=monthly", "schedule": "0 12 1 * *" }
  ]
}
```

참고: Vercel Cron은 UTC 기준. KST 08:00 = UTC 23:00 (전일), KST 21:00 = UTC 12:00.

주간 리포트: 매주 일요일 저녁 (UTC 12:00 = KST 21:00)
월간 리포트: 매월 1일 저녁 (UTC 12:00 = KST 21:00)

### 점검 Route Handler

`POST /api/ai/advisor/check`

1. 사용자 프로필 로드
2. 전체 캐시플로우 데이터 수집 (라벨 포함)
3. 기간별 집계 (고정비 총합, 변동비 총합, 카테고리별, 전월 비교)
4. Claude API 호출:

```
시스템 프롬프트:
너는 한국 개인 금융 전문 어드바이저다.

사용자 프로필:
- 투자 스타일: {investmentStyle} — {investmentNote}
- 월 저축 목표: {savingsGoalMonthly}원
- 카테고리별 예산: {budgets}
- 메모: {memo}

캐시플로우 데이터:
{aggregatedData}

오늘 거래:
{todayTransactions}

아래 형식으로 점검 리포트를 작성해라:
1. score: 0~100 금융 점수
2. status: "green" | "yellow" | "red"
3. highlights: 잘하고 있는 부분 (1~3개)
4. warnings: 주의할 부분 (0~3개)
5. suggestions: 개선 제안 (1~3개)
6. summary: 한 줄 요약

JSON으로만 응답.
```

5. 리포트 저장 → 점수 기록 → 웹 푸시 발송

### 금융 점수 (0~100)

AI가 아래 기준을 종합하여 산출:

| 기준 | 설명 |
|------|------|
| 예산 준수 | 카테고리별 예산 대비 실적 |
| 저축률 | 월 저축 목표 대비 달성률 |
| 고정비 비율 | 수입 대비 고정비 비율 (낮을수록 양호) |
| 변동비 추이 | 전월/전주 대비 변동비 증감 |
| 비정기지출 | 비정기지출 빈도 및 금액 |

색상:
- 🟢 초록 (70~100): 양호
- 🟡 노랑 (40~69): 주의
- 🔴 빨강 (0~39): 위험

점수 저장: `advisor-store`에 날짜별 `{ date: string, score: number, status: 'green' | 'yellow' | 'red' }` 배열. 잔디밭/그래프 렌더링용.

### 주간/월간 리포트

일일 점검과 동일한 구조이지만 기간이 다름:
- 주간: 최근 7일 데이터 집계 + 7일 점수 추이 분석
- 월간: 전월 전체 데이터 + 전전월 대비 변화 분석

`type` 쿼리 파라미터로 구분: `?type=daily` (기본), `?type=weekly`, `?type=monthly`

### 웹 푸시 알림

**서버 (VAPID):**
- 환경변수: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_EMAIL`
- `web-push` npm 패키지 (서버사이드 전용)
- `/api/ai/push` Route Handler: 구독 등록/해제

**클라이언트 (Service Worker):**
- `public/sw.js`: push 이벤트 수신 → notification 표시
- 앱 초기화 시 Service Worker 등록 + 구독 동의 요청
- 구독 정보 (endpoint, keys)를 서버에 전달하여 저장

**알림 내용:**
```
title: "Be Rich 금융 점검"
body: "오늘 점수 82점 🟢 — 외식비 주의, 저축 목표 달성중"
click → 앱 대시보드로 이동
```

### AI 채팅

`POST /api/ai/advisor/chat`

요청:
```json
{
  "message": "이번 달 외식 좀 많이 한 거 같은데 어때?",
  "history": [...]  // 최근 대화 이력
}
```

서버에서:
1. 사용자 프로필 + 캐시플로우 데이터를 시스템 프롬프트에 주입
2. 대화 이력 + 새 메시지를 Claude API에 전달
3. SSE (Server-Sent Events) 스트리밍으로 응답

시스템 프롬프트:
```
너는 "Be Rich" 앱의 금융 어드바이저다.
사용자의 실제 금융 데이터를 기반으로 조언한다.
친근하되 전문적인 톤. 한국어로 대화.

사용자 프로필: {profile}
최근 캐시플로우 요약: {summary}
최근 점수 추이: {recentScores}
```

대화 이력: `chat-store` (Zustand persist, `be-rich-chat`), 최근 50건 유지.

### Claude 클라이언트

`src/shared/api/claude-client.ts`

```typescript
// 서버사이드 전용
// 환경변수: ANTHROPIC_API_KEY
// 모델: claude-sonnet-4-6 (어드바이저 점검), claude-sonnet-4-6 (채팅)
// 엔드포인트: https://api.anthropic.com/v1/messages
// 채팅은 stream: true 사용
```

---

## 환경변수 (v2 추가분)

```
# Mock 모드
NEXT_PUBLIC_USE_MOCK=true

# Gemini (라벨링)
GEMINI_API_KEY=

# Claude (어드바이저)
ANTHROPIC_API_KEY=

# Web Push (VAPID)
VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_EMAIL=
```

---

## 데이터 저장 전략

MVP는 localStorage 유지:

| 스토어 | persist 키 | 내용 |
|--------|-----------|------|
| `label-store` | `be-rich-labels` | 거래별 3축 라벨 |
| `category-store` | `be-rich-categories` | 커스텀 카테고리 목록 |
| `layout-store` | `be-rich-layout` | 대시보드 위젯 배치 |
| `profile-store` | `be-rich-profile` | 사용자 프로필 (투자 스타일, 목표) |
| `advisor-store` | `be-rich-advisor` | 일별 점수, 리포트 이력 |
| `chat-store` | `be-rich-chat` | AI 채팅 이력 (최근 50건) |
| (기존) | `be-rich-auth` | PIN 인증 |
| (기존) | `be-rich-connect` | 연결된 기관 |
| (기존) | `be-rich-period` | 기간 필터 |
| (기존) | `be-rich-widgets` | (v2에서 layout-store로 대체) |

소셜 로그인 + DB 도입 시 (이슈 #1) 서버사이드 저장으로 전환.

---

## 미결정 사항

없음. 모든 설계 결정 완료.

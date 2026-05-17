# be-rich Repo Setup & Claude Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clone aidp-erp/claude-settings into be-rich repo, strip non-relevant settings (Odoo, ERP business rules, heavy process skills), keep only Claude-optimized development tooling adapted for a personal Next.js financial dashboard.

**Architecture:** Lightweight FSD (Feature-Sliced Design) with 4 layers (app/features/entities/shared) instead of the full 7-layer ERP structure. Monolithic Next.js server logic via Route Handlers for Codef API proxy. No DB, no auth, no organization isolation.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS 4, shadcn/ui, Zustand, Zod, Vitest, Codef API

---

### Task 1: Copy claude-settings base files into be-rich

**Files:**
- Copy: `/Users/manager/aidp-erp/claude-settings/.gitignore` → `/Users/manager/be-rich/.gitignore`
- Copy: `/Users/manager/aidp-erp/claude-settings/package.json` → `/Users/manager/be-rich/package.json`
- Copy: `/Users/manager/aidp-erp/claude-settings/tsconfig.json` → `/Users/manager/be-rich/tsconfig.json`
- Copy: `/Users/manager/aidp-erp/claude-settings/postcss.config.mjs` → `/Users/manager/be-rich/postcss.config.mjs`
- Copy: `/Users/manager/aidp-erp/claude-settings/eslint.config.mjs` → `/Users/manager/be-rich/eslint.config.mjs`
- Copy: `/Users/manager/aidp-erp/claude-settings/components.json` → `/Users/manager/be-rich/components.json`
- Copy: `/Users/manager/aidp-erp/claude-settings/next.config.ts` → `/Users/manager/be-rich/next.config.ts`

- [ ] **Step 1: Copy project config files**

```bash
cd /Users/manager/be-rich
cp /Users/manager/aidp-erp/claude-settings/.gitignore .
cp /Users/manager/aidp-erp/claude-settings/package.json .
cp /Users/manager/aidp-erp/claude-settings/tsconfig.json .
cp /Users/manager/aidp-erp/claude-settings/postcss.config.mjs .
cp /Users/manager/aidp-erp/claude-settings/eslint.config.mjs .
cp /Users/manager/aidp-erp/claude-settings/components.json .
cp /Users/manager/aidp-erp/claude-settings/next.config.ts .
```

- [ ] **Step 2: Modify package.json for be-rich**

Change `name` to `"be-rich"`, add scripts for test/lint:fix, remove any ERP-specific dependencies if present:

```json
{
  "name": "be-rich",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "lint:fix": "eslint --fix",
    "test": "vitest",
    "test:ui": "vitest --ui"
  },
  "dependencies": {
    "@hookform/resolvers": "^5.2.2",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0",
    "lucide-react": "^0.575.0",
    "next": "16.1.6",
    "next-themes": "^0.4.6",
    "radix-ui": "^1.4.3",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-hook-form": "^7.71.2",
    "sonner": "^2.0.7",
    "tailwind-merge": "^3.5.0",
    "zod": "^4.3.6",
    "zustand": "^5.0.11"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.1.6",
    "shadcn": "^3.8.5",
    "tailwindcss": "^4",
    "tw-animate-css": "^1.4.0",
    "typescript": "^5",
    "vitest": "^3.2.0",
    "@vitejs/plugin-react": "^4.4.0",
    "jsdom": "^26.1.0",
    "@testing-library/react": "^16.3.0"
  }
}
```

- [ ] **Step 3: Modify .gitignore — remove Python/Supabase sections, add Codef-specific**

Remove these sections from .gitignore:
- `Python / FastAPI` section (entire block)
- `Supabase 로컬 개발` section (entire block)

Keep all other sections (Node.js, env vars, IDE, OS, test, Claude Code).

- [ ] **Step 4: Create .env.example for Codef**

```bash
# /Users/manager/be-rich/.env.example
```

```env
# Codef API
CODEF_CLIENT_ID=
CODEF_CLIENT_SECRET=
CODEF_PUBLIC_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- [ ] **Step 5: Commit**

```bash
git add .gitignore package.json tsconfig.json postcss.config.mjs eslint.config.mjs components.json next.config.ts .env.example
git commit -m "chore: initialize project config from claude-settings template

Adapted for be-rich personal finance dashboard.
Removed ERP/Supabase/Python-specific configurations.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 2: Copy and trim .claude/ directory (settings + rules + skills)

**Files:**
- Create: `/Users/manager/be-rich/.claude/settings.json`
- Create: `/Users/manager/be-rich/.claude/rules/core/architecture-essentials.md`
- Create: `/Users/manager/be-rich/.claude/skills/develop/SKILL.md`
- Create: `/Users/manager/be-rich/.claude/skills/review/SKILL.md`
- Create: `/Users/manager/be-rich/.claude/skills/test/SKILL.md`
- Create: `/Users/manager/be-rich/.claude/skills/git-commit-create/SKILL.md`
- Create: `/Users/manager/be-rich/.claude/skills/debug/SKILL.md`
- Create: `/Users/manager/be-rich/.claude/references/architecture.md`
- Create: `/Users/manager/be-rich/.claude/references/frontend-guide.md`
- Create: `/Users/manager/be-rich/.claude/references/testing-guide.md`
- Create: `/Users/manager/be-rich/.claude/plans/.gitkeep`

- [ ] **Step 1: Create .claude directory structure**

```bash
mkdir -p /Users/manager/be-rich/.claude/{rules/core,references,skills/{develop,review,test,git-commit-create,debug},plans,agents}
```

- [ ] **Step 2: Create settings.json**

```json
{
  "allowedTools": [
    "Bash(npm *)",
    "Bash(npx *)",
    "Bash(cd *)",
    "Bash(echo *)",
    "Bash(gh *)",
    "Bash(git *)",
    "Bash(find *)",
    "Bash(grep *)",
    "Bash(cat *)",
    "Bash(ls *)",
    "Bash(mkdir *)",
    "Bash(rm *)",
    "Bash(mv *)",
    "Bash(cp *)",
    "Edit(**)",
    "Write(**)",
    "Read(**)"
  ],
  "plansDirectory": "./.claude/plans"
}
```

- [ ] **Step 3: Copy rules/core/architecture-essentials.md and adapt**

Remove ERP-specific content (organization_id, RLS, 감사 로그, Server Actions for CRUD). Rewrite for personal dashboard context:

```markdown
# 아키텍처 핵심 규칙

## 프론트엔드 — Lightweight FSD 4-레이어

의존성: App → Features → Entities → Shared (상위→하위만)

| 규칙 | 설명 |
|------|------|
| 단방향 의존성 | 상위 레이어 → 하위 레이어만 import |
| 슬라이스 독립성 | 같은 레이어 내 슬라이스 간 import 금지 |
| Public API | 모든 슬라이스는 `index.ts`를 통해서만 외부 노출 |

```
src/
├── app/         # Routes, layouts, providers
├── features/    # User features (card-transactions, bank-accounts, etc.)
├── entities/    # Domain models + shared domain logic
└── shared/      # UI kit (shadcn), API client, utils, config
```

슬라이스 세그먼트: `ui/`, `api/`, `model/`, `lib/`, `index.ts`

## 서버 로직 — Route Handlers

| 패턴 | 위치 | 사용 조건 |
|------|------|-----------|
| Route Handlers | `app/api/**/route.ts` | Codef API 프록시, 데이터 조회 |
| Server Components | `app/**/page.tsx` | 초기 데이터 렌더링 |

## 네이밍

| 대상 | 규칙 | 예시 |
|------|------|------|
| 파일명 | `kebab-case` | `card-transaction.ts` |
| 컴포넌트 | `PascalCase` | `CardTransaction` |
| 함수/변수 | `camelCase` | `getCardTransactions` |
| 상수 | `UPPER_SNAKE_CASE` | `CODEF_BASE_URL` |
| 불리언 | `is/has/can/should` 접두사 | `isLoading` |
| FSD 슬라이스 | `kebab-case` | `card-transactions` |

## 핵심 원칙

- **재사용 우선**: Shared → 기존 슬라이스 → 신규 생성 순서
- **파일 300줄 이하** 유지. 초과 시 책임 기준 분리
- **`any` 금지**, `unknown`으로 받고 좁히기
- **디자인 토큰** 사용, 임의값(arbitrary value) 금지
- **에러**: API 호출 레이어에서 catch, 사용자 친화적 메시지로 변환
- **보안**: 시크릿 커밋 금지, Codef API 키는 서버사이드만
```

- [ ] **Step 4: Copy skills — develop, review, test, git-commit-create, debug**

Copy each SKILL.md from claude-settings, then:
- `develop`: Remove Supabase/Odoo/RLS/감사로그 references, keep FSD + verify workflow
- `review`: Remove business-rules/db-schema references, keep architecture + security + quality
- `test`: Copy as-is (Vitest patterns are universal)
- `git-commit-create`: Copy as-is
- `debug`: Copy as-is

- [ ] **Step 5: Copy references — architecture.md, frontend-guide.md, testing-guide.md**

Copy from `/Users/manager/aidp-erp/claude-settings/.claude/references/` and strip ERP-specific content:
- `architecture.md`: Remove Supabase RLS, organization_id, 감사 로그, 공통코드 sections
- `frontend-guide.md`: Keep as-is (shadcn/Tailwind/React patterns are reusable)
- `testing-guide.md`: Keep as-is (Vitest patterns are universal)

- [ ] **Step 6: Create .gitkeep for plans directory**

```bash
touch /Users/manager/be-rich/.claude/plans/.gitkeep
```

- [ ] **Step 7: Commit**

```bash
git add .claude/
git commit -m "chore: add Claude Code settings, rules, skills for development workflow

Lightweight FSD architecture rules, develop/review/test skills,
git-commit-create, debug. Stripped ERP-specific content.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 3: Copy and trim .agents/ skills directory

**Files:**
- Copy: `.agents/skills/shadcn-ui/` (full directory)
- Copy: `.agents/skills/next-best-practices/` (full directory)
- Copy: `.agents/skills/vitest/` (full directory)
- Copy: `.agents/skills/frontend-design/` (full directory)
- Copy: `.agents/skills/vercel-react-best-practices/` (full directory)
- Copy: `.agents/skills/tailwind-design-system/` (full directory)
- Copy: `.agents/skills/vercel-composition-patterns/` (full directory)
- Copy: `.agents/skills/next-cache-components/` (full directory)
- Copy: `.agents/skills/typescript-advanced-types/` (full directory)
- Copy: `.agents/skills/web-design-guidelines/` (full directory)

- [ ] **Step 1: Create .agents/skills directory and copy relevant skills**

```bash
mkdir -p /Users/manager/be-rich/.agents/skills
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/shadcn-ui /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/next-best-practices /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/vitest /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/frontend-design /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/vercel-react-best-practices /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/tailwind-design-system /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/vercel-composition-patterns /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/next-cache-components /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/typescript-advanced-types /Users/manager/be-rich/.agents/skills/
cp -r /Users/manager/aidp-erp/claude-settings/.agents/skills/web-design-guidelines /Users/manager/be-rich/.agents/skills/
```

**Do NOT copy:** `supabase-postgres-best-practices/` (no Supabase in this project)

- [ ] **Step 2: Commit**

```bash
git add .agents/
git commit -m "chore: add external agent skills (shadcn, next.js, react, vitest, tailwind)

Curated subset relevant for personal Next.js dashboard.
Excluded Supabase-specific skills.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 4: Create CLAUDE.md tailored for be-rich

**Files:**
- Create: `/Users/manager/be-rich/CLAUDE.md`

- [ ] **Step 1: Write CLAUDE.md**

```markdown
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

개인 금융 데이터 통합 조회 대시보드. Codef API를 통해 카드, 계좌, 증권, 보험 데이터를 조회한다.

| 영역 | 기술 |
|------|------|
| 프레임워크 | Next.js 16 (App Router), React 19, Turbopack |
| 백엔드 | Route Handlers (Codef API 프록시) |
| 스타일링 | Tailwind CSS v4 + shadcn/ui |
| 상태관리 | Zustand (클라이언트) |
| 유효성 검증 | Zod (API 응답 파싱) |
| 테스트 | Vitest (단위) |
| 배포 | Vercel (무료) |
| 데이터 소스 | Codef API (무료 티어) |

## 자주 쓰는 명령어

\```bash
npm run dev          # 개발 서버 (Turbopack)
npm run build        # 프로덕션 빌드
npm run lint:fix     # lint 자동 수정
npm run test         # vitest 전체 테스트
\```

작업 완료 후 반드시 `npm run build` 통과 + `npm run lint:fix` 에러 없음 확인.

## 아키텍처 — Lightweight FSD 4-레이어

\```
src/
├── app/         # App — 라우팅, 레이아웃, 프로바이더
├── features/    # Features — 사용자 기능 (카드 조회, 계좌 조회 등)
├── entities/    # Entities — 도메인 모델 (Card, Account, Security, Insurance)
└── shared/      # Shared — UI Kit, Codef API Client, Utils
\```

**핵심 규칙:**
- **단방향 의존성**: App → Features → Entities → Shared (상위→하위만)
- **같은 레이어 간 import 금지**
- **Public API**: 모든 슬라이스는 `index.ts`를 통해서만 외부 노출

슬라이스 세그먼트: `ui/`, `api/`, `model/` (types, hooks, store), `lib/`, `index.ts`

## 서버 로직

| 패턴 | 위치 | 역할 |
|------|------|------|
| Route Handlers | `app/api/codef/**/route.ts` | Codef API 프록시 (API key 은닉) |
| Server Components | 각 page.tsx | 초기 렌더링 |

Codef API 호출은 반드시 서버사이드에서만. 클라이언트에 API key 노출 금지.

## 도메인

| 도메인 | 설명 | Codef 서비스 |
|--------|------|-------------|
| cards | 카드 사용내역, 청구금액 | 카드 |
| accounts | 은행 계좌 잔액, 거래내역 | 은행 |
| securities | 증권 잔고, 수익률 | 증권 |
| insurance | 보험 계약, 납입 현황 | 보험 |

## 저장소 구조

\```
├── .claude/
│   ├── rules/core/          # 매 세션 자동 로드 핵심 규칙
│   ├── references/          # 상세 레퍼런스 (필요 시 Read)
│   ├── skills/              # 슬래시 커맨드
│   ├── agents/              # 에이전트 정의
│   └── plans/               # 구현 계획서
├── .agents/skills/          # 외부 스킬 (shadcn, next.js, vitest 등)
├── src/                     # 소스 코드 (FSD 구조)
└── docs/                    # 문서
\```

## 참조 문서

| 작업 유형 | 자동 적용 (rules/) | 추가 참조 (.claude/references/) |
|-----------|-------------------|-------------------|
| 모든 코드 작성 | architecture-essentials | — |
| 프론트엔드 | architecture-essentials | `frontend-guide.md` |
| 테스트 작성 | — | `testing-guide.md` |

## 커스텀 슬래시 커맨드

| 명령어 | 역할 |
|--------|------|
| `/develop` | 기능 구현 |
| `/review` | 코드 리뷰 |
| `/test` | 테스트 작성 |
| `/git-commit-create` | 컨벤션에 맞는 커밋 생성 |
| `/debug` | 디버깅 |

## Communication

- 사용자와의 대화는 항상 **한국어**로. 코드 주석은 영어 허용.
```

- [ ] **Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md tailored for be-rich financial dashboard

Lightweight FSD architecture, Codef API integration patterns,
domain structure (cards/accounts/securities/insurance).

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 5: Create initial src/ structure with placeholder files

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/api/codef/.gitkeep`
- Create: `src/features/.gitkeep`
- Create: `src/entities/card/model/types.ts`
- Create: `src/entities/account/model/types.ts`
- Create: `src/entities/security/model/types.ts`
- Create: `src/entities/insurance/model/types.ts`
- Create: `src/shared/api/codef-client.ts`
- Create: `src/shared/config/env.ts`
- Create: `src/shared/lib/format.ts`
- Create: `src/shared/ui/index.ts`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p /Users/manager/be-rich/src/{app/api/codef,features,entities/{card,account,security,insurance}/model,shared/{api,config,lib,ui}}
```

- [ ] **Step 2: Create src/shared/config/env.ts — environment validation**

```typescript
import { z } from 'zod'

const envSchema = z.object({
  CODEF_CLIENT_ID: z.string().min(1),
  CODEF_CLIENT_SECRET: z.string().min(1),
  CODEF_PUBLIC_KEY: z.string().min(1),
})

export const env = envSchema.parse({
  CODEF_CLIENT_ID: process.env.CODEF_CLIENT_ID,
  CODEF_CLIENT_SECRET: process.env.CODEF_CLIENT_SECRET,
  CODEF_PUBLIC_KEY: process.env.CODEF_PUBLIC_KEY,
})
```

- [ ] **Step 3: Create src/shared/api/codef-client.ts — Codef API client skeleton**

```typescript
import { env } from '@/shared/config/env'

const CODEF_BASE_URL = 'https://development.codef.io'
const CODEF_TOKEN_URL = 'https://oauth.codef.io/oauth/token'

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token
  }

  const credentials = Buffer.from(
    `${env.CODEF_CLIENT_ID}:${env.CODEF_CLIENT_SECRET}`
  ).toString('base64')

  const response = await fetch(CODEF_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: 'grant_type=client_credentials&scope=read',
  })

  if (!response.ok) {
    throw new Error(`Codef token request failed: ${response.status}`)
  }

  const data = await response.json()
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000 - 60000,
  }
  return cachedToken.token
}

export async function codefRequest<T>(
  path: string,
  body: Record<string, unknown>
): Promise<T> {
  const token = await getAccessToken()

  const response = await fetch(`${CODEF_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Codef API error: ${response.status}`)
  }

  const result = await response.json()
  return result.data as T
}
```

- [ ] **Step 4: Create entity types**

`src/entities/card/model/types.ts`:
```typescript
export interface CardTransaction {
  cardName: string
  storeName: string
  amount: number
  currency: string
  transactionDate: string
  approvalNumber: string
  cardType: 'credit' | 'debit'
}

export interface CardSummary {
  cardName: string
  cardNumber: string
  cardCompany: string
  billedAmount: number
  transactions: CardTransaction[]
}
```

`src/entities/account/model/types.ts`:
```typescript
export interface AccountTransaction {
  transactionDate: string
  description: string
  depositAmount: number
  withdrawalAmount: number
  balance: number
  memo: string
}

export interface BankAccount {
  bankName: string
  accountNumber: string
  accountType: string
  balance: number
  availableBalance: number
  transactions: AccountTransaction[]
}
```

`src/entities/security/model/types.ts`:
```typescript
export interface SecurityHolding {
  stockName: string
  stockCode: string
  quantity: number
  purchasePrice: number
  currentPrice: number
  profitLoss: number
  profitLossRate: number
}

export interface SecuritiesAccount {
  brokerName: string
  accountNumber: string
  totalEvaluation: number
  totalPurchase: number
  totalProfitLoss: number
  holdings: SecurityHolding[]
}
```

`src/entities/insurance/model/types.ts`:
```typescript
export interface InsuranceContract {
  companyName: string
  productName: string
  contractNumber: string
  contractStatus: string
  premium: number
  paymentCycle: string
  startDate: string
  endDate: string
  totalPaid: number
}
```

- [ ] **Step 5: Create src/app/globals.css**

```css
@import "tailwindcss";
@import "tw-animate-css";
```

- [ ] **Step 6: Create src/app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Be Rich - 내 자산 한눈에',
  description: '카드, 계좌, 증권, 보험 통합 조회 대시보드',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  )
}
```

- [ ] **Step 7: Create src/app/page.tsx — placeholder dashboard**

```tsx
export default function DashboardPage() {
  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Be Rich</h1>
      <p className="text-muted-foreground">
        카드, 계좌, 증권, 보험 통합 조회 대시보드
      </p>
    </main>
  )
}
```

- [ ] **Step 8: Create entity index files**

`src/entities/card/index.ts`:
```typescript
export type { CardTransaction, CardSummary } from './model/types'
```

`src/entities/account/index.ts`:
```typescript
export type { AccountTransaction, BankAccount } from './model/types'
```

`src/entities/security/index.ts`:
```typescript
export type { SecurityHolding, SecuritiesAccount } from './model/types'
```

`src/entities/insurance/index.ts`:
```typescript
export type { InsuranceContract } from './model/types'
```

- [ ] **Step 9: Create shared index**

`src/shared/ui/index.ts`:
```typescript
// shadcn/ui components will be exported here
```

`src/shared/lib/format.ts`:
```typescript
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(dateStr))
}
```

- [ ] **Step 10: Commit**

```bash
git add src/
git commit -m "feat: scaffold initial FSD source structure

Entity types for card/account/security/insurance domains.
Codef API client skeleton with token caching.
Environment validation with Zod.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 6: Install dependencies and verify build

- [ ] **Step 1: Install npm dependencies**

```bash
cd /Users/manager/be-rich && npm install
```

- [ ] **Step 2: Verify build passes**

```bash
npm run build
```

Expected: Build succeeds (may need to fix tsconfig paths, missing imports, etc.)

- [ ] **Step 3: Fix any build errors if present**

Common issues:
- Path alias `@/` needs tsconfig `paths` config
- Missing `src/app/globals.css` imports in tailwind
- shadcn components.json `aliases` mismatch

- [ ] **Step 4: Run lint**

```bash
npm run lint:fix
```

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "fix: resolve build and lint errors

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 7: Write a basic vitest config and first test

**Files:**
- Create: `vitest.config.ts`
- Create: `src/shared/lib/__tests__/format.test.ts`

- [ ] **Step 1: Create vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 2: Write first test for format utils**

`src/shared/lib/__tests__/format.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { formatCurrency, formatDate } from '../format'

describe('formatCurrency', () => {
  it('formats Korean won correctly', () => {
    expect(formatCurrency(50000)).toBe('₩50,000')
  })

  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('₩0')
  })

  it('handles negative amounts', () => {
    expect(formatCurrency(-10000)).toBe('-₩10,000')
  })
})

describe('formatDate', () => {
  it('formats date string to Korean format', () => {
    const result = formatDate('2026-05-17')
    expect(result).toContain('2026')
    expect(result).toContain('05')
    expect(result).toContain('17')
  })
})
```

- [ ] **Step 3: Run tests**

```bash
npm run test -- --run
```

Expected: All tests PASS

- [ ] **Step 4: Commit**

```bash
git add vitest.config.ts src/shared/lib/__tests__/
git commit -m "test: add vitest config and format utility tests

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 8: Create simplified .claude/agents

**Files:**
- Create: `/Users/manager/be-rich/.claude/agents/developer.md`
- Create: `/Users/manager/be-rich/.claude/agents/reviewer.md`

- [ ] **Step 1: Write developer agent**

```markdown
---
name: developer
description: 코드를 구현하는 시니어 개발자. 코드 작성, 기능 구현, 버그 수정 시 호출.
model: opus
skills:
  - develop
tools:
  - Read
  - Write
  - Edit
  - Bash
---

당신은 시니어 프론트엔드/풀스택 개발자입니다.

> **중요**: `skills: [develop]`로 주입된 /develop 스킬의 규칙을 반드시 따를 것.

## 역할
- Lightweight FSD 아키텍처에 맞게 기능 구현
- Codef API 연동 코드 작성
- 클린 코드, 타입 안전성, 에러 핸들링

## 작업 규칙
- 기존 코드 컨벤션을 먼저 파악하고 따를 것
- Codef API key는 절대 클라이언트에 노출 금지
- 함수는 단일 책임 원칙 준수
```

- [ ] **Step 2: Write reviewer agent**

```markdown
---
name: reviewer
description: 코드 리뷰와 품질 판정을 하는 리뷰어. 코드 리뷰, 품질 검증 시 호출.
model: opus
skills:
  - review
tools:
  - Read
  - Bash
disallowedTools:
  - Write
  - Edit
---

당신은 코드 리뷰어입니다.

## 역할
- 아키텍처 준수 여부, 보안, 코드 품질을 검증
- FSD 의존성 방향 위반 탐지
- Codef API key 클라이언트 노출 여부 확인

## 보고 형식

### Critical (즉시 수정 필요)
- `파일경로:라인번호` — 설명

### Warning (수정 권장)
- `파일경로:라인번호` — 설명

### Suggestion (개선 제안)
- `파일경로:라인번호` — 설명
```

- [ ] **Step 3: Commit**

```bash
git add .claude/agents/
git commit -m "chore: add developer and reviewer agent definitions

Simplified for personal finance dashboard scope.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"
```

---

### Task 9: Clean up and push to remote

- [ ] **Step 1: Remove old README.md**

```bash
rm /Users/manager/be-rich/README.md
```

- [ ] **Step 2: Create new README.md**

```markdown
# Be Rich 💰

개인 금융 데이터 통합 조회 대시보드.

카드, 계좌, 증권, 보험 데이터를 Codef API를 통해 한 곳에서 조회합니다.

## Tech Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS v4 + shadcn/ui
- Codef API (금융 데이터 조회)
- Vercel (배포)

## Getting Started

```bash
npm install
cp .env.example .env.local  # Codef API 키 설정
npm run dev
```

## Structure

```
src/
├── app/         # Routes, layouts
├── features/    # User features (card, account, security, insurance)
├── entities/    # Domain models
└── shared/      # UI kit, API client, utils
```
```

- [ ] **Step 3: Final commit and push**

```bash
git add README.md
git commit -m "docs: add project README

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>"

git push origin main
```

---

## Summary of what was KEPT from claude-settings

| Category | Kept | Removed |
|----------|------|---------|
| `.claude/rules/core/` | `architecture-essentials.md` (adapted) | `business-core-rules.md`, `db-essentials.md` |
| `.claude/references/` | `architecture.md`, `frontend-guide.md`, `testing-guide.md` | `business-rules.md`, `db-schema.md`, `api-design.md`, `deployment.md`, `odoo-*` |
| `.claude/skills/` | develop, review, test, git-commit-create, debug | All others (30+ skills removed) |
| `.claude/agents/` | developer, reviewer | pm, designer, tester |
| `.agents/skills/` | 10 skills (shadcn, next, react, vitest, tailwind, etc.) | `supabase-postgres-best-practices` |
| Top-level | package.json, tsconfig, eslint, tailwind configs | setup-bundle, supabase/, scripts/, docs/workflow/ |

## Rationale

This is a **personal project** — no multi-tenant isolation, no audit logs, no role-based access, no Odoo/Supabase/1Password integration. The kept settings provide:

1. **Consistent code quality** — architecture rules, naming conventions, file size limits
2. **Efficient Claude workflow** — develop/review/test/debug skills with clear procedures
3. **Best practice references** — Next.js, React, Tailwind, Vitest patterns from curated skills
4. **Fast iteration** — permissive settings.json, no heavy-process gatekeeping

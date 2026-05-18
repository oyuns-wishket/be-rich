# Phase 3: Codef 연동 & 계정 등록 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Integrate with Codef API to allow users to register financial institution credentials, receive a connectedId, and manage connected accounts. All API calls proxy through Next.js Route Handlers to keep secrets server-side.

**Architecture:** Server-side Codef API client handles OAuth2 token lifecycle (7-day expiry, auto-refresh) and RSA password encryption. Route Handlers at `/api/codef/*` proxy requests. Client stores only the connectedId in localStorage via Zustand persist. Institution list is static data (no API call needed). The connect page uses a step-flow: pick institution → enter credentials → loading → success.

**Tech Stack:** Next.js 16 Route Handlers, Zod 4 for response validation, Node.js `crypto` for RSA, Zustand 5, existing glass design system components.

---

## File Structure

```
src/
├── shared/
│   ├── api/
│   │   ├── codef-client.ts          # Create: OAuth2 token + request helper (server-only)
│   │   └── codef-types.ts           # Create: Zod schemas for Codef responses
│   └── config/
│       └── institutions.ts          # Create: Bank/card institution codes + names
├── features/
│   └── connect/
│       ├── model/
│       │   ├── connect-store.ts     # Create: Zustand store (connectedId, institutions)
│       │   └── __tests__/
│       │       └── connect-store.test.ts
│       ├── ui/
│       │   ├── institution-picker.tsx  # Create: Grid of selectable institutions
│       │   ├── credential-form.tsx     # Create: ID/PW input form
│       │   └── connected-list.tsx      # Create: Connected accounts list
│       └── index.ts                    # Create: Feature barrel
├── app/
│   ├── api/codef/
│   │   ├── connect/
│   │   │   └── route.ts            # Create: POST create connectedId
│   │   ├── add/
│   │   │   └── route.ts            # Create: POST add institution
│   │   └── disconnect/
│   │       └── route.ts            # Create: POST delete institution
│   ├── connect/
│   │   └── page.tsx                # Create: Connection flow page
│   └── page.tsx                    # Modify: Add connect navigation
```

---

### Task 1: Environment Config & Codef Client

**Files:**
- Create: `.env.local.example`
- Create: `src/shared/config/codef.ts`
- Create: `src/shared/api/codef-client.ts`

- [ ] **Step 1: Create .env.local.example**

```
CODEF_CLIENT_ID=
CODEF_CLIENT_SECRET=
CODEF_PUBLIC_KEY=
CODEF_API_URL=https://sandbox.codef.io
CODEF_OAUTH_URL=https://oauth.codef.io
```

- [ ] **Step 2: Create codef config**

```ts
// src/shared/config/codef.ts
export const codefConfig = {
  clientId: process.env.CODEF_CLIENT_ID ?? '',
  clientSecret: process.env.CODEF_CLIENT_SECRET ?? '',
  publicKey: process.env.CODEF_PUBLIC_KEY ?? '',
  apiUrl: process.env.CODEF_API_URL ?? 'https://sandbox.codef.io',
  oauthUrl: process.env.CODEF_OAUTH_URL ?? 'https://oauth.codef.io',
} as const
```

- [ ] **Step 3: Create codef-client.ts**

```ts
// src/shared/api/codef-client.ts
import crypto from 'crypto'
import { codefConfig } from '@/shared/config/codef'

let cachedToken: { accessToken: string; expiresAt: number } | null = null

export async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.accessToken
  }

  const { clientId, clientSecret, oauthUrl } = codefConfig
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')

  const res = await fetch(`${oauthUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials&scope=read',
  })

  if (!res.ok) {
    throw new Error(`Codef OAuth failed: ${res.status}`)
  }

  const data = await res.json()
  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }

  return cachedToken.accessToken
}

export function encryptRSA(data: string): string {
  const { publicKey } = codefConfig
  const key = `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`
  const encrypted = crypto.publicEncrypt(
    { key, padding: crypto.constants.RSA_PKCS1_PADDING },
    Buffer.from(data)
  )
  return encrypted.toString('base64')
}

export async function codefRequest<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const token = await getAccessToken()
  const { apiUrl } = codefConfig

  const res = await fetch(`${apiUrl}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (res.status === 401) {
    cachedToken = null
    const retryToken = await getAccessToken()
    const retry = await fetch(`${apiUrl}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${retryToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    return decodeResponse<T>(retry)
  }

  return decodeResponse<T>(res)
}

async function decodeResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  const decoded = decodeURIComponent(text)
  return JSON.parse(decoded) as T
}
```

- [ ] **Step 4: Commit**

```bash
git add .env.local.example src/shared/config/codef.ts src/shared/api/codef-client.ts
git commit -m "feat(codef): add Codef API client with OAuth2 token and RSA encryption"
```

---

### Task 2: Institution Registry & Types

**Files:**
- Create: `src/shared/config/institutions.ts`
- Create: `src/shared/api/codef-types.ts`

- [ ] **Step 1: Create institution data**

```ts
// src/shared/config/institutions.ts
export type BusinessType = 'BK' | 'CD'

export type Institution = {
  code: string
  name: string
  businessType: BusinessType
  loginType: '0' | '1'
}

export const BANKS: Institution[] = [
  { code: '0004', name: 'KB국민은행', businessType: 'BK', loginType: '1' },
  { code: '0088', name: '신한은행', businessType: 'BK', loginType: '1' },
  { code: '0081', name: '하나은행', businessType: 'BK', loginType: '1' },
  { code: '0020', name: '우리은행', businessType: 'BK', loginType: '1' },
  { code: '0011', name: 'NH농협은행', businessType: 'BK', loginType: '1' },
  { code: '0003', name: 'IBK기업은행', businessType: 'BK', loginType: '1' },
  { code: '0090', name: '카카오뱅크', businessType: 'BK', loginType: '1' },
  { code: '0089', name: '케이뱅크', businessType: 'BK', loginType: '1' },
  { code: '0092', name: '토스뱅크', businessType: 'BK', loginType: '1' },
]

export const CARDS: Institution[] = [
  { code: '0302', name: 'KB국민카드', businessType: 'CD', loginType: '1' },
  { code: '0305', name: '신한카드', businessType: 'CD', loginType: '1' },
  { code: '0303', name: '하나카드', businessType: 'CD', loginType: '1' },
  { code: '0304', name: '삼성카드', businessType: 'CD', loginType: '1' },
  { code: '0306', name: '현대카드', businessType: 'CD', loginType: '1' },
  { code: '0309', name: '우리카드', businessType: 'CD', loginType: '1' },
  { code: '0307', name: '롯데카드', businessType: 'CD', loginType: '1' },
  { code: '0311', name: 'NH농협카드', businessType: 'CD', loginType: '1' },
]

export const ALL_INSTITUTIONS = [...BANKS, ...CARDS]

export function getInstitution(code: string): Institution | undefined {
  return ALL_INSTITUTIONS.find((i) => i.code === code)
}
```

- [ ] **Step 2: Create Codef response types with Zod**

```ts
// src/shared/api/codef-types.ts
import { z } from 'zod/v4'

export const CodefResultSchema = z.object({
  code: z.string(),
  message: z.string(),
})

export const CodefAccountResponseSchema = z.object({
  result: CodefResultSchema,
  data: z.object({
    connectedId: z.string().optional(),
    successList: z.array(z.record(z.unknown())).optional(),
    errorList: z.array(z.record(z.unknown())).optional(),
  }),
})

export type CodefAccountResponse = z.infer<typeof CodefAccountResponseSchema>

export const CODEF_SUCCESS = 'CF-00000'

export function isCodefSuccess(result: { code: string }): boolean {
  return result.code === CODEF_SUCCESS
}
```

- [ ] **Step 3: Commit**

```bash
git add src/shared/config/institutions.ts src/shared/api/codef-types.ts
git commit -m "feat(codef): add institution registry and Codef response types"
```

---

### Task 3: Connect Store

**Files:**
- Create: `src/features/connect/model/connect-store.ts`
- Create: `src/features/connect/model/__tests__/connect-store.test.ts`

- [ ] **Step 1: Create test**

```ts
// src/features/connect/model/__tests__/connect-store.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useConnectStore } from '../connect-store'

beforeEach(() => {
  useConnectStore.setState({ connectedId: null, institutions: [] })
  localStorage.clear()
})

describe('useConnectStore', () => {
  it('starts with no connected accounts', () => {
    const { connectedId, institutions } = useConnectStore.getState()
    expect(connectedId).toBeNull()
    expect(institutions).toEqual([])
  })

  it('setConnectedId stores the id and adds institution', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    const { connectedId, institutions } = useConnectStore.getState()
    expect(connectedId).toBe('test-id')
    expect(institutions).toHaveLength(1)
    expect(institutions[0].code).toBe('0004')
  })

  it('addInstitution appends to existing list', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().addInstitution({ code: '0088', name: '신한은행', businessType: 'BK' })
    expect(useConnectStore.getState().institutions).toHaveLength(2)
  })

  it('removeInstitution removes by code', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().addInstitution({ code: '0088', name: '신한은행', businessType: 'BK' })
    useConnectStore.getState().removeInstitution('0004')
    expect(useConnectStore.getState().institutions).toHaveLength(1)
    expect(useConnectStore.getState().institutions[0].code).toBe('0088')
  })

  it('clearAll resets everything', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().clearAll()
    expect(useConnectStore.getState().connectedId).toBeNull()
    expect(useConnectStore.getState().institutions).toEqual([])
  })
})
```

- [ ] **Step 2: Implement store**

```ts
// src/features/connect/model/connect-store.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ConnectedInstitution = {
  code: string
  name: string
  businessType: 'BK' | 'CD'
}

type ConnectState = {
  connectedId: string | null
  institutions: ConnectedInstitution[]
  setConnectedId: (id: string, institution: ConnectedInstitution) => void
  addInstitution: (institution: ConnectedInstitution) => void
  removeInstitution: (code: string) => void
  clearAll: () => void
}

export const useConnectStore = create<ConnectState>()(
  persist(
    (set) => ({
      connectedId: null,
      institutions: [],
      setConnectedId: (id, institution) =>
        set({ connectedId: id, institutions: [institution] }),
      addInstitution: (institution) =>
        set((state) => ({ institutions: [...state.institutions, institution] })),
      removeInstitution: (code) =>
        set((state) => ({
          institutions: state.institutions.filter((i) => i.code !== code),
        })),
      clearAll: () => set({ connectedId: null, institutions: [] }),
    }),
    { name: 'be-rich-connect' }
  )
)
```

- [ ] **Step 3: Run tests, commit**

```bash
npm test -- src/features/connect/model/__tests__/connect-store.test.ts
git add src/features/connect/model/connect-store.ts src/features/connect/model/__tests__/connect-store.test.ts
git commit -m "feat(connect): add Zustand store for connected accounts"
```

---

### Task 4: Route Handlers — Connect, Add, Disconnect

**Files:**
- Create: `src/app/api/codef/connect/route.ts`
- Create: `src/app/api/codef/add/route.ts`
- Create: `src/app/api/codef/disconnect/route.ts`

- [ ] **Step 1: Create connect route (create connectedId)**

```ts
// src/app/api/codef/connect/route.ts
import { NextResponse } from 'next/server'
import { codefRequest, encryptRSA } from '@/shared/api/codef-client'
import { CodefAccountResponseSchema, isCodefSuccess } from '@/shared/api/codef-types'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { organization, businessType, id, password } = body as {
    organization?: string
    businessType?: string
    id?: string
    password?: string
  }

  if (!organization || !businessType || !id || !password) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const encryptedPassword = encryptRSA(password)

    const raw = await codefRequest<unknown>('/v1/account/create', {
      accountList: [
        {
          countryCode: 'KR',
          businessType,
          clientType: 'P',
          organization,
          loginType: '1',
          id,
          password: encryptedPassword,
        },
      ],
    })

    const parsed = CodefAccountResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json(
        { error: parsed.result.message, code: parsed.result.code },
        { status: 422 }
      )
    }

    return NextResponse.json({
      connectedId: parsed.data.connectedId,
      successList: parsed.data.successList,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

- [ ] **Step 2: Create add route (add institution to existing connectedId)**

```ts
// src/app/api/codef/add/route.ts
import { NextResponse } from 'next/server'
import { codefRequest, encryptRSA } from '@/shared/api/codef-client'
import { CodefAccountResponseSchema, isCodefSuccess } from '@/shared/api/codef-types'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { connectedId, organization, businessType, id, password } = body as {
    connectedId?: string
    organization?: string
    businessType?: string
    id?: string
    password?: string
  }

  if (!connectedId || !organization || !businessType || !id || !password) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const encryptedPassword = encryptRSA(password)

    const raw = await codefRequest<unknown>('/v1/account/add', {
      connectedId,
      accountList: [
        {
          countryCode: 'KR',
          businessType,
          clientType: 'P',
          organization,
          loginType: '1',
          id,
          password: encryptedPassword,
        },
      ],
    })

    const parsed = CodefAccountResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json(
        { error: parsed.result.message, code: parsed.result.code },
        { status: 422 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

- [ ] **Step 3: Create disconnect route**

```ts
// src/app/api/codef/disconnect/route.ts
import { NextResponse } from 'next/server'
import { codefRequest } from '@/shared/api/codef-client'
import { CodefAccountResponseSchema, isCodefSuccess } from '@/shared/api/codef-types'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { connectedId, organization, businessType } = body as {
    connectedId?: string
    organization?: string
    businessType?: string
  }

  if (!connectedId || !organization || !businessType) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const raw = await codefRequest<unknown>('/v1/account/delete', {
      connectedId,
      accountList: [
        {
          countryCode: 'KR',
          businessType,
          clientType: 'P',
          organization,
        },
      ],
    })

    const parsed = CodefAccountResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json(
        { error: parsed.result.message, code: parsed.result.code },
        { status: 422 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/api/codef/
git commit -m "feat(codef): add Route Handlers for connect, add, and disconnect"
```

---

### Task 5: InstitutionPicker Component

**Files:**
- Create: `src/features/connect/ui/institution-picker.tsx`

- [ ] **Step 1: Create component**

```tsx
// src/features/connect/ui/institution-picker.tsx
'use client'

import { GlassCard } from '@/shared/ui'
import { cn } from '@/shared/ui'
import { BANKS, CARDS, type Institution } from '@/shared/config/institutions'

type InstitutionPickerProps = {
  onSelect: (institution: Institution) => void
  disabledCodes?: string[]
}

export function InstitutionPicker({ onSelect, disabledCodes = [] }: InstitutionPickerProps) {
  return (
    <div className="space-y-6">
      <Section title="은행" institutions={BANKS} onSelect={onSelect} disabledCodes={disabledCodes} />
      <Section title="카드" institutions={CARDS} onSelect={onSelect} disabledCodes={disabledCodes} />
    </div>
  )
}

function Section({
  title,
  institutions,
  onSelect,
  disabledCodes,
}: {
  title: string
  institutions: Institution[]
  onSelect: (inst: Institution) => void
  disabledCodes: string[]
}) {
  return (
    <div>
      <h3 className="text-[13px] font-semibold text-[var(--color-txt-secondary)] mb-2">{title}</h3>
      <div className="grid grid-cols-3 gap-2">
        {institutions.map((inst) => {
          const isDisabled = disabledCodes.includes(inst.code)
          return (
            <button
              key={inst.code}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelect(inst)}
              className={cn(
                'text-left px-4 py-3 rounded-[14px] border-[0.5px] transition-all duration-150',
                'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.12)]',
                'hover:bg-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)]',
                isDisabled && 'opacity-40 cursor-not-allowed hover:bg-[rgba(255,255,255,0.06)]'
              )}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: inst.businessType === 'BK'
                      ? 'var(--color-domain-bank)'
                      : 'var(--color-domain-card)',
                  }}
                />
                <span className="text-[13px] font-medium text-[var(--color-txt-primary)]">
                  {inst.name}
                </span>
              </div>
              {isDisabled && (
                <span className="text-[11px] text-[var(--color-txt-secondary)] mt-0.5 block">연결됨</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/connect/ui/institution-picker.tsx
git commit -m "feat(connect): add InstitutionPicker grid component"
```

---

### Task 6: CredentialForm Component

**Files:**
- Create: `src/features/connect/ui/credential-form.tsx`

- [ ] **Step 1: Create component**

```tsx
// src/features/connect/ui/credential-form.tsx
'use client'

import { useState } from 'react'
import { GlassCard } from '@/shared/ui'
import type { Institution } from '@/shared/config/institutions'

type CredentialFormProps = {
  institution: Institution
  onSubmit: (id: string, password: string) => Promise<void>
  onCancel: () => void
  isLoading: boolean
  error: string | null
}

export function CredentialForm({ institution, onSubmit, onCancel, isLoading, error }: CredentialFormProps) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id.trim() || !password.trim()) return
    await onSubmit(id.trim(), password)
  }

  return (
    <GlassCard className="px-6 py-8 w-full max-w-sm">
      <div className="flex items-center gap-2 mb-6">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{
            backgroundColor: institution.businessType === 'BK'
              ? 'var(--color-domain-bank)'
              : 'var(--color-domain-card)',
          }}
        />
        <h3 className="text-[16px] font-bold text-[var(--color-txt-primary)]">
          {institution.name}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[12px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
            아이디
          </label>
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            disabled={isLoading}
            autoComplete="username"
            className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.15)] text-[14px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[rgba(255,255,255,0.3)] transition-colors"
            placeholder="금융기관 아이디"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[var(--color-txt-secondary)] mb-1.5">
            비밀번호
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
            className="w-full px-4 py-2.5 rounded-xl bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.15)] text-[14px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[rgba(255,255,255,0.3)] transition-colors"
            placeholder="비밀번호"
          />
        </div>

        {error && (
          <p className="text-[13px] text-[var(--color-txt-negative)] text-center">{error}</p>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 py-2.5 rounded-xl text-[13px] font-medium text-[var(--color-txt-secondary)] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.1)] transition-colors disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={isLoading || !id.trim() || !password.trim()}
            className="flex-1 py-2.5 rounded-xl text-[13px] font-semibold text-white bg-gradient-to-r from-[#6366f1] to-[#818cf8] hover:from-[#5558e6] hover:to-[#7578f3] transition-all disabled:opacity-50"
          >
            {isLoading ? '연결 중...' : '연결하기'}
          </button>
        </div>
      </form>
    </GlassCard>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/connect/ui/credential-form.tsx
git commit -m "feat(connect): add CredentialForm component for institution login"
```

---

### Task 7: ConnectedList Component

**Files:**
- Create: `src/features/connect/ui/connected-list.tsx`

- [ ] **Step 1: Create component**

```tsx
// src/features/connect/ui/connected-list.tsx
'use client'

import { useState } from 'react'
import { GlassCard } from '@/shared/ui'
import { useConnectStore } from '../model/connect-store'

export function ConnectedList() {
  const { institutions, connectedId, removeInstitution, clearAll } = useConnectStore()
  const [deletingCode, setDeletingCode] = useState<string | null>(null)

  if (institutions.length === 0) {
    return (
      <GlassCard className="px-6 py-8 text-center">
        <p className="text-[14px] text-[var(--color-txt-secondary)]">
          연결된 금융기관이 없습니다
        </p>
        <p className="text-[12px] text-[var(--color-txt-secondary)] mt-1">
          위에서 금융기관을 선택하여 연결하세요
        </p>
      </GlassCard>
    )
  }

  const handleDisconnect = async (code: string, businessType: string) => {
    if (!connectedId) return
    setDeletingCode(code)
    try {
      const res = await fetch('/api/codef/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: code, businessType }),
      })
      if (res.ok) {
        removeInstitution(code)
        if (institutions.length <= 1) {
          clearAll()
        }
      }
    } finally {
      setDeletingCode(null)
    }
  }

  return (
    <div>
      <h3 className="text-[13px] font-semibold text-[var(--color-txt-secondary)] mb-2">
        연결된 기관 ({institutions.length})
      </h3>
      <div className="space-y-1.5">
        {institutions.map((inst) => (
          <GlassCard key={inst.code} variant="sm" className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: inst.businessType === 'BK'
                    ? 'var(--color-domain-bank)'
                    : 'var(--color-domain-card)',
                }}
              />
              <span className="text-[13px] font-medium text-[var(--color-txt-primary)]">
                {inst.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleDisconnect(inst.code, inst.businessType)}
              disabled={deletingCode === inst.code}
              className="text-[11px] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-negative)] transition-colors disabled:opacity-50"
            >
              {deletingCode === inst.code ? '해제 중...' : '연결 해제'}
            </button>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/connect/ui/connected-list.tsx
git commit -m "feat(connect): add ConnectedList component for managing linked institutions"
```

---

### Task 8: Connect Feature Barrel

**Files:**
- Create: `src/features/connect/index.ts`

- [ ] **Step 1: Create barrel**

```ts
// src/features/connect/index.ts
export { useConnectStore } from './model/connect-store'
export { InstitutionPicker } from './ui/institution-picker'
export { CredentialForm } from './ui/credential-form'
export { ConnectedList } from './ui/connected-list'
```

- [ ] **Step 2: Commit**

```bash
git add src/features/connect/index.ts
git commit -m "feat(connect): add feature barrel index.ts"
```

---

### Task 9: Connect Page

**Files:**
- Create: `src/app/connect/page.tsx`

The connect page orchestrates a step flow:
1. Show InstitutionPicker + ConnectedList
2. On institution select → show CredentialForm
3. On form submit → call API → on success → back to step 1 with updated list

- [ ] **Step 1: Create connect page**

```tsx
// src/app/connect/page.tsx
'use client'

import { useState } from 'react'
import { AppShell } from '@/shared/ui'
import {
  useConnectStore,
  InstitutionPicker,
  CredentialForm,
  ConnectedList,
} from '@/features/connect'
import type { Institution } from '@/shared/config/institutions'

export default function ConnectPage() {
  const { connectedId, setConnectedId, addInstitution, institutions } = useConnectStore()
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConnect = async (id: string, password: string) => {
    if (!selectedInstitution) return
    setIsLoading(true)
    setError(null)

    try {
      const isFirstConnect = !connectedId
      const endpoint = isFirstConnect ? '/api/codef/connect' : '/api/codef/add'
      const body = isFirstConnect
        ? {
            organization: selectedInstitution.code,
            businessType: selectedInstitution.businessType,
            id,
            password,
          }
        : {
            connectedId,
            organization: selectedInstitution.code,
            businessType: selectedInstitution.businessType,
            id,
            password,
          }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? '연결에 실패했습니다.')
        return
      }

      if (isFirstConnect) {
        const data = await res.json()
        setConnectedId(data.connectedId, {
          code: selectedInstitution.code,
          name: selectedInstitution.name,
          businessType: selectedInstitution.businessType,
        })
      } else {
        addInstitution({
          code: selectedInstitution.code,
          name: selectedInstitution.name,
          businessType: selectedInstitution.businessType,
        })
      }

      setSelectedInstitution(null)
    } catch {
      setError('연결 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  const disabledCodes = institutions.map((i) => i.code)

  return (
    <AppShell title="금융기관 연결">
      <div className="space-y-6">
        {selectedInstitution ? (
          <div className="flex justify-center">
            <CredentialForm
              institution={selectedInstitution}
              onSubmit={handleConnect}
              onCancel={() => {
                setSelectedInstitution(null)
                setError(null)
              }}
              isLoading={isLoading}
              error={error}
            />
          </div>
        ) : (
          <InstitutionPicker onSelect={setSelectedInstitution} disabledCodes={disabledCodes} />
        )}

        <ConnectedList />
      </div>
    </AppShell>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/connect/page.tsx
git commit -m "feat(connect): add /connect page with institution registration flow"
```

---

### Task 10: Dashboard Navigation & Middleware Update

**Files:**
- Modify: `src/app/page.tsx` — add "금융기관 연결" link
- Modify: `src/middleware.ts` — allow `/connect` route (already allowed since it's not in PUBLIC_PATHS — it requires auth, which is correct)

- [ ] **Step 1: Add navigation link to dashboard**

In `src/app/page.tsx`, add a link button next to the logout button in AppShell's action area. Replace the `action` prop to include both the connect link and logout:

```tsx
// In DashboardPage, update the action prop of AppShell:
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
```

- [ ] **Step 2: Run tests, lint, build**

```bash
npm test && npm run lint:fix && npm run build
```

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat(connect): add institution connect link to dashboard header"
```

---

## Self-Review

### Spec Coverage

| Spec requirement | Covered by |
|---|---|
| 커넥티드 아이디 생성 API | Task 4 — Route Handler POST /api/codef/connect |
| 금융기관 선택 → ID/PW 입력 | Task 5 (picker) + Task 6 (form) + Task 9 (page) |
| 스크래핑 진행률 표시 | Task 6 — isLoading state with "연결 중..." text |
| 연결된 계정 목록 관리 (추가/삭제) | Task 7 (ConnectedList) + Task 4 (add/disconnect routes) |
| 연결 정보는 localStorage 저장 (connectedId만) | Task 3 — Zustand persist, stores only connectedId + institution metadata |

### Type Consistency

- `Institution` type defined in Task 2, used across Tasks 5-9 consistently
- `ConnectedInstitution` in connect-store matches subset of `Institution`
- `codefRequest<T>` generic used consistently in all route handlers
- `CodefAccountResponseSchema` Zod schema used for validation in all route handlers

### Placeholder Check

No TBD, TODO, or incomplete sections found.

import { NextResponse } from 'next/server'
import { isMockMode, getMockBankAccounts, getMockBankTransactions } from '@/shared/mock'
import { codefRequest } from '@/shared/api/codef-client'
import {
  BankAccountListResponseSchema,
  BankTransactionListResponseSchema,
  isCodefSuccess,
  type BankAccount,
  type BankTransaction,
} from '@/shared/api/codef-types'

export async function POST(request: Request) {
  if (isMockMode()) {
    let mockBody: Record<string, unknown> = {}
    try { mockBody = await request.json() } catch { /* empty */ }
    const mockType = mockBody.type as string | undefined
    if (mockType === 'transactions') {
      return NextResponse.json({ transactions: getMockBankTransactions() })
    }
    return NextResponse.json({ accounts: getMockBankAccounts() })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { connectedId, organization, type } = body as {
    connectedId?: string
    organization?: string
    type?: 'accounts' | 'transactions'
  }

  if (!connectedId || !organization) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    if (type === 'transactions') {
      return await getTransactions(connectedId, organization, body as Record<string, unknown>)
    }
    return await getAccounts(connectedId, organization)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

async function getAccounts(connectedId: string, organization: string) {
  const raw = await codefRequest<unknown>('/v1/kr/bank/p/account/account-list', {
    connectedId,
    organization,
    countryCode: 'KR',
    businessType: 'BK',
    clientType: 'P',
  })

  const parsed = BankAccountListResponseSchema.parse(raw)

  if (!isCodefSuccess(parsed.result)) {
    return NextResponse.json({ error: parsed.result.message }, { status: 422 })
  }

  const accounts: BankAccount[] = Array.isArray(parsed.data)
    ? parsed.data
    : parsed.data.resAccountList ?? []

  return NextResponse.json({ accounts })
}

async function getTransactions(
  connectedId: string,
  organization: string,
  body: Record<string, unknown>
) {
  const { account, startDate, endDate } = body as {
    account?: string
    startDate?: string
    endDate?: string
  }

  if (!account) {
    return NextResponse.json({ error: 'Missing account number' }, { status: 400 })
  }

  const today = new Date()
  const defaultStart = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '')
  const defaultEnd = today.toISOString().slice(0, 10).replace(/-/g, '')

  const raw = await codefRequest<unknown>('/v1/kr/bank/p/account/transaction-list', {
    connectedId,
    organization,
    countryCode: 'KR',
    businessType: 'BK',
    clientType: 'P',
    account,
    startDate: (startDate as string) ?? defaultStart,
    endDate: (endDate as string) ?? defaultEnd,
    orderBy: '0',
  })

  const parsed = BankTransactionListResponseSchema.parse(raw)

  if (!isCodefSuccess(parsed.result)) {
    return NextResponse.json({ error: parsed.result.message }, { status: 422 })
  }

  const transactions: BankTransaction[] = Array.isArray(parsed.data)
    ? parsed.data
    : parsed.data.resTrHistoryList ?? []

  return NextResponse.json({ transactions })
}

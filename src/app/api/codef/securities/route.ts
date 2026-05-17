import { NextResponse } from 'next/server'
import { isMockMode, getMockSecuritiesAccounts } from '@/shared/mock'
import { codefRequest } from '@/shared/api/codef-client'
import {
  SecuritiesResponseSchema,
  isCodefSuccess,
  type SecuritiesAccount,
} from '@/shared/api/codef-types'

export async function POST(request: Request) {
  if (isMockMode()) {
    return NextResponse.json({ accounts: getMockSecuritiesAccounts() })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { connectedId, organization } = body as {
    connectedId?: string
    organization?: string
  }

  if (!connectedId || !organization) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const raw = await codefRequest<unknown>('/v1/kr/stock/p/account/account-list', {
      connectedId,
      organization,
      countryCode: 'KR',
      businessType: 'ST',
      clientType: 'P',
    })

    const parsed = SecuritiesResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json({ error: parsed.result.message }, { status: 422 })
    }

    let accounts: SecuritiesAccount[] = []
    if (Array.isArray(parsed.data)) {
      accounts = parsed.data
    } else if ('resAccountList' in parsed.data && parsed.data.resAccountList) {
      accounts = parsed.data.resAccountList
    } else if ('resAccount' in parsed.data) {
      accounts = [parsed.data as SecuritiesAccount]
    }

    return NextResponse.json({ accounts })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

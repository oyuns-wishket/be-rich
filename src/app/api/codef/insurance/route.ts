import { NextResponse } from 'next/server'
import { isMockMode, getMockInsuranceContracts } from '@/shared/mock'
import { codefRequest } from '@/shared/api/codef-client'
import {
  InsuranceResponseSchema,
  isCodefSuccess,
  type InsuranceContract,
} from '@/shared/api/codef-types'

export async function POST(request: Request) {
  if (isMockMode()) {
    return NextResponse.json({ contracts: getMockInsuranceContracts() })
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
    const raw = await codefRequest<unknown>('/v1/kr/insurance/p/account/contract-list', {
      connectedId,
      organization,
      countryCode: 'KR',
      businessType: 'IS',
      clientType: 'P',
    })

    const parsed = InsuranceResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json({ error: parsed.result.message }, { status: 422 })
    }

    let contracts: InsuranceContract[] = []
    if (Array.isArray(parsed.data)) {
      contracts = parsed.data
    } else if ('resInsuranceList' in parsed.data && parsed.data.resInsuranceList) {
      contracts = parsed.data.resInsuranceList
    } else if ('resContractNo' in parsed.data) {
      contracts = [parsed.data as InsuranceContract]
    }

    return NextResponse.json({ contracts })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

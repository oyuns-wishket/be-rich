import { NextResponse } from 'next/server'
import { isMockMode, getMockCardApprovals } from '@/shared/mock'
import { codefRequest } from '@/shared/api/codef-client'
import {
  CardApprovalListResponseSchema,
  isCodefSuccess,
  type CardApproval,
} from '@/shared/api/codef-types'

export async function POST(request: Request) {
  if (isMockMode()) {
    return NextResponse.json({ approvals: getMockCardApprovals() })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { connectedId, organization, startDate, endDate } = body as {
    connectedId?: string
    organization?: string
    startDate?: string
    endDate?: string
  }

  if (!connectedId || !organization) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const today = new Date()
    const defaultStart = new Date(today.getFullYear(), today.getMonth(), 1)
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '')
    const defaultEnd = today.toISOString().slice(0, 10).replace(/-/g, '')

    const raw = await codefRequest<unknown>('/v1/kr/card/p/account/approval-list', {
      connectedId,
      organization,
      countryCode: 'KR',
      businessType: 'CD',
      clientType: 'P',
      startDate: startDate ?? defaultStart,
      endDate: endDate ?? defaultEnd,
      orderBy: '0',
      inquiryType: '0',
    })

    const parsed = CardApprovalListResponseSchema.parse(raw)

    if (!isCodefSuccess(parsed.result)) {
      return NextResponse.json({ error: parsed.result.message }, { status: 422 })
    }

    const approvals: CardApproval[] = Array.isArray(parsed.data)
      ? parsed.data
      : parsed.data.resApprovalList ?? []

    return NextResponse.json({ approvals })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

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

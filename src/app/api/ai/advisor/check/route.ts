import { z } from 'zod'
import { NextResponse } from 'next/server'
import { callClaude } from '@/shared/api/claude-client'

const checkSchema = z.object({
  profile: z.record(z.string(), z.any()).optional(),
  cashflowSummary: z.record(z.string(), z.any()).optional(),
  todayTransactions: z.array(z.unknown()).optional(),
  type: z.enum(['daily', 'weekly', 'monthly']).default('daily'),
})

type CheckReport = {
  score: number
  status: 'green' | 'yellow' | 'red'
  highlights: string[]
  warnings: string[]
  suggestions: string[]
  summary: string
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = checkSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 400 },
      )
    }
    const { profile, cashflowSummary, todayTransactions, type } = parsed.data

    const periodLabel =
      type === 'weekly' ? '이번 주' : type === 'monthly' ? '이번 달' : '오늘'

    const systemPrompt = `너는 한국 개인 금융 전문 어드바이저다.

사용자 프로필:
- 투자 스타일: ${profile?.investmentStyle ?? '미설정'} — ${profile?.investmentNote ?? ''}
- 월 저축 목표: ${profile?.savingsGoalMonthly ?? 0}원
- 카테고리별 예산: ${JSON.stringify(profile?.budgets ?? {})}
- 메모: ${profile?.memo ?? ''}

캐시플로우 데이터:
${JSON.stringify(cashflowSummary ?? {})}

${periodLabel} 거래:
${JSON.stringify(todayTransactions ?? [])}

아래 JSON 형식으로만 응답해라. 설명 없이 JSON만:
{
  "score": 0~100 사이 정수,
  "status": "green" | "yellow" | "red",
  "highlights": ["잘하고 있는 부분 1~3개"],
  "warnings": ["주의할 부분 0~3개"],
  "suggestions": ["개선 제안 1~3개"],
  "summary": "한 줄 요약"
}

점수 기준:
- 예산 준수율, 저축률, 고정비 비율, 변동비 추이, 비정기지출 빈도를 종합
- 70~100: green (양호), 40~69: yellow (주의), 0~39: red (위험)`

    const result = await callClaude(systemPrompt, [
      { role: 'user', content: `${periodLabel} 금융 점검을 해줘.` },
    ])

    const jsonMatch = result.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Invalid AI response' }, { status: 502 })
    }

    const report: CheckReport = JSON.parse(jsonMatch[0])

    return NextResponse.json({ report, type, date: new Date().toISOString().slice(0, 10) })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

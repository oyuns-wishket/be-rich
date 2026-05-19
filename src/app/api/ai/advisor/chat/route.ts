import { z } from 'zod'
import { streamClaude } from '@/shared/api/claude-client'

const chatSchema = z.object({
  message: z.string().max(2000),
  history: z
    .array(
      z.object({
        role: z.string(),
        content: z.string(),
      }),
    )
    .max(50)
    .default([]),
  profile: z.unknown().optional(),
  cashflowSummary: z.unknown().optional(),
  recentScores: z.unknown().optional(),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = chatSchema.safeParse(body)
    if (!parsed.success) {
      return new Response(
        JSON.stringify({ error: 'Invalid request', details: parsed.error.flatten() }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      )
    }
    const { message, history, profile, cashflowSummary, recentScores } = parsed.data

    const systemPrompt = `너는 "Be Rich" 앱의 금융 어드바이저다.
사용자의 실제 금융 데이터를 기반으로 조언한다.
친근하되 전문적인 톤. 한국어로 대화.

사용자 프로필: ${JSON.stringify(profile ?? {})}
최근 캐시플로우 요약: ${JSON.stringify(cashflowSummary ?? {})}
최근 점수 추이: ${JSON.stringify(recentScores ?? [])}`

    const messages = [
      ...history.map((h: { role: string; content: string }) => ({
        role: h.role as 'user' | 'assistant',
        content: h.content,
      })),
      { role: 'user' as const, content: message },
    ]

    const stream = await streamClaude(systemPrompt, messages)

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

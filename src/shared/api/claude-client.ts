import 'server-only'

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

type ClaudeMessage = {
  role: 'user' | 'assistant'
  content: string
}

type ClaudeResponse = {
  content: { type: 'text'; text: string }[]
}

export async function callClaude(
  systemPrompt: string,
  messages: ClaudeMessage[],
  options?: { maxTokens?: number },
): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const res = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: options?.maxTokens ?? 2048,
        system: systemPrompt,
        messages,
      }),
      signal: controller.signal,
    })

    if (!res.ok) {
      const errorBody = await res.text()
      throw new Error(`Claude API error ${res.status}: ${errorBody}`)
    }

    const data: ClaudeResponse = await res.json()
    return data.content[0]?.text ?? ''
  } finally {
    clearTimeout(timeout)
  }
}

export async function streamClaude(
  systemPrompt: string,
  messages: ClaudeMessage[],
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not configured')

  const res = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      stream: true,
      system: systemPrompt,
      messages,
    }),
  })

  if (!res.ok) {
    const errorBody = await res.text()
    throw new Error(`Claude API error ${res.status}: ${errorBody}`)
  }

  // Transform Claude's SSE stream to a simple text SSE stream for the client
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()

  const transformStream = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      const text = decoder.decode(chunk, { stream: true })
      const lines = text.split('\n')
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        if (data === '[DONE]') {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          return
        }
        try {
          const parsed = JSON.parse(data)
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text: parsed.delta.text })}\n\n`),
            )
          }
        } catch {
          // skip malformed lines
        }
      }
    },
  })

  return res.body!.pipeThrough(transformStream)
}

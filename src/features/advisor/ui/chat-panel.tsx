'use client'

import { useState, useRef, useEffect } from 'react'
import { GlassCard, cn } from '@/shared/ui'
import { useChatStore } from '../model/chat-store'
import { useProfileStore } from '../model/profile-store'
import { useAdvisorStore } from '../model/advisor-store'

type ChatPanelProps = {
  cashflowSummary?: Record<string, unknown>
  className?: string
}

export function ChatPanel({ cashflowSummary, className }: ChatPanelProps) {
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const { messages, isStreaming, addMessage, appendToMessage, setStreaming } = useChatStore()
  const profile = useProfileStore((s) => s.profile)
  const recentScores = useAdvisorStore((s) => s.getRecentScores(7))

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isStreaming) return

    setInput('')
    addMessage({ role: 'user', content: text })

    const assistantId = addMessage({ role: 'assistant', content: '' })
    setStreaming(true)

    try {
      const history = messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('/api/ai/advisor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history,
          profile,
          cashflowSummary,
          recentScores,
        }),
      })

      if (!res.ok) throw new Error('Chat request failed')

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6)
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              if (parsed.text) {
                appendToMessage(assistantId, parsed.text)
              }
            } catch {
              // skip malformed SSE data
            }
          }
        }
      }
    } catch {
      appendToMessage(assistantId, '\n\n_오류가 발생했습니다. 다시 시도해주세요._')
    } finally {
      setStreaming(false)
    }
  }

  return (
    <GlassCard className={cn('flex flex-col min-h-[400px]', className)}>
      <div className="flex items-center justify-between px-4 py-3 border-b-[0.5px] border-[var(--color-divider-strong)]">
        <p className="text-[13px] font-medium text-[var(--color-txt-secondary)]">AI {'어드바이저'}</p>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => useChatStore.getState().clearHistory()}
            className="text-[10px] text-[var(--color-txt-secondary)] hover:text-[var(--color-txt-primary)]"
          >
            {'대화 초기화'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[13px] text-[var(--color-txt-secondary)] mb-2">
              {'금융에 대해 무엇이든 물어보세요'}
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              {['이번 달 지출 분석해줘', '저축 목표 달성 가능할까?', '외식비 줄이는 방법'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => { setInput(q) }}
                  className="text-[11px] text-[var(--color-accent)] bg-[var(--color-glass-sm-bg)] rounded-full px-3 py-1.5 border-[0.5px] border-[var(--color-glass-sm-border)] hover:bg-[var(--color-glass-hover)]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
              msg.role === 'user'
                ? 'ml-auto bg-[var(--color-accent)] text-white rounded-br-md'
                : 'mr-auto bg-[var(--color-glass-sm-bg)] text-[var(--color-txt-primary)] rounded-bl-md',
            )}
          >
            <p className="whitespace-pre-wrap">{msg.content}</p>
          </div>
        ))}

        {isStreaming && messages[messages.length - 1]?.content === '' && (
          <div className="mr-auto bg-[var(--color-glass-sm-bg)] text-[var(--color-txt-secondary)] rounded-2xl rounded-bl-md px-3.5 py-2.5">
            <span className="animate-pulse">{'생각 중...'}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="px-4 py-3 border-t-[0.5px] border-[var(--color-divider-strong)]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={'메시지를 입력하세요...'}
            disabled={isStreaming}
            className="flex-1 bg-[var(--color-glass-sm-bg)] border-[0.5px] border-[var(--color-glass-sm-border)] rounded-xl px-3.5 py-2.5 text-[13px] text-[var(--color-txt-primary)] placeholder:text-[var(--color-txt-secondary)] focus:outline-none focus:border-[var(--color-accent)] disabled:opacity-50"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isStreaming || !input.trim()}
            className="px-4 py-2.5 rounded-xl text-[13px] font-semibold bg-[var(--color-accent)] text-white hover:opacity-90 transition-opacity disabled:opacity-30"
          >
            {'전송'}
          </button>
        </div>
      </div>
    </GlassCard>
  )
}

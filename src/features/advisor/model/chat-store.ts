import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

type ChatState = {
  messages: ChatMessage[]
  isStreaming: boolean
  addMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => string
  updateMessage: (id: string, content: string) => void
  appendToMessage: (id: string, text: string) => void
  setStreaming: (streaming: boolean) => void
  clearHistory: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      isStreaming: false,
      addMessage: (msg) => {
        const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        set((s) => ({
          messages: [...s.messages, { ...msg, id, timestamp: Date.now() }].slice(-50),
        }))
        return id
      },
      updateMessage: (id, content) =>
        set((s) => ({
          messages: s.messages.map((m) => (m.id === id ? { ...m, content } : m)),
        })),
      appendToMessage: (id, text) =>
        set((s) => ({
          messages: s.messages.map((m) =>
            m.id === id ? { ...m, content: m.content + text } : m
          ),
        })),
      setStreaming: (streaming) => set({ isStreaming: streaming }),
      clearHistory: () => set({ messages: [] }),
    }),
    { name: 'be-rich-chat' },
  ),
)

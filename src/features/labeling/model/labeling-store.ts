import { create } from 'zustand'
import { useLabelStore } from './label-store'
import { useCategoryStore } from './category-store'
import type { TransactionLabel } from './types'

type LabelingStatus = 'idle' | 'labeling' | 'done' | 'error'

type LabelableTransaction = {
  id: string
  date: string
  domain: 'bank' | 'card'
  storeName?: string
  description?: string
  amount: number
  organization: string
  organizationName: string
}

type LabelingState = {
  status: LabelingStatus
  progress: { completed: number; total: number }
  error: string | null

  autoLabel: (transactions: LabelableTransaction[]) => Promise<void>
  reset: () => void
}

const BATCH_SIZE = 25

export function createBatches<T>(items: T[], size: number): T[][] {
  const batches: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size))
  }
  return batches
}

export const useLabelingStore = create<LabelingState>((set, get) => ({
  status: 'idle',
  progress: { completed: 0, total: 0 },
  error: null,

  autoLabel: async (transactions) => {
    if (get().status === 'labeling') return

    const labelStore = useLabelStore.getState()
    const categoryStore = useCategoryStore.getState()

    const unlabeledIds = new Set(labelStore.getUnlabeledIds(transactions.map((t) => t.id)))
    const unlabeled = transactions.filter((t) => unlabeledIds.has(t.id))

    if (unlabeled.length === 0) {
      set({ status: 'done', progress: { completed: 0, total: 0 } })
      return
    }

    set({ status: 'labeling', progress: { completed: 0, total: unlabeled.length }, error: null })

    const categories = categoryStore.categories.map((c) => c.id)
    const { userCorrections } = useLabelStore.getState()
    const batches = createBatches(unlabeled, BATCH_SIZE)

    let completed = 0

    for (const batch of batches) {
      if (get().status !== 'labeling') return

      try {
        const requestBody = {
          transactions: batch.map((t) => ({
            id: t.id,
            date: t.date,
            ...(t.storeName && { storeName: t.storeName }),
            ...(t.description && { description: t.description }),
            amount: t.amount,
            organization: t.organizationName,
          })),
          categories,
          userCorrections,
        }

        const res = await fetch('/api/ai/label', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        })

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: 'Unknown error' }))
          set({ status: 'error', error: errData.error ?? `HTTP ${res.status}` })
          return
        }

        const data = await res.json()
        const newLabels: Record<string, TransactionLabel> = {}
        const batchIds = new Set(batch.map((t) => t.id))

        for (const item of data.labels ?? []) {
          if (!batchIds.has(item.id)) continue
          newLabels[item.id] = {
            flow: item.flow,
            category: item.category,
            tags: item.tags,
            confidence: item.confidence,
            source: 'ai',
          }
        }

        useLabelStore.getState().bulkSetLabels(newLabels)
        completed += batch.length
        set({ progress: { completed, total: unlabeled.length } })
      } catch (err) {
        set({
          status: 'error',
          error: err instanceof Error ? err.message : 'Labeling failed',
        })
        return
      }
    }

    set({ status: 'done' })
  },

  reset: () => set({ status: 'idle', progress: { completed: 0, total: 0 }, error: null }),
}))

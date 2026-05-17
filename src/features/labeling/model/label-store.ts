import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TransactionLabel } from './types'

export type UserCorrection = {
  storeName: string
  userCategory: string
  userTags?: string[]
}

type LabelState = {
  labels: Record<string, TransactionLabel>
  userCorrections: UserCorrection[]
  setLabel: (transactionId: string, label: TransactionLabel) => void
  removeLabel: (transactionId: string) => void
  bulkSetLabels: (newLabels: Record<string, TransactionLabel>) => void
  correctLabel: (
    transactionId: string,
    storeName: string,
    updates: { flow?: TransactionLabel['flow']; category?: string; tags?: string[] },
  ) => void
  getUnlabeledIds: (allIds: string[]) => string[]
  getReviewQueue: () => string[]
  clearAll: () => void
}

const REVIEW_THRESHOLD = 0.7

export const useLabelStore = create<LabelState>()(
  persist(
    (set, get) => ({
      labels: {},
      userCorrections: [],

      setLabel: (transactionId, label) =>
        set((state) => ({ labels: { ...state.labels, [transactionId]: label } })),

      removeLabel: (transactionId) =>
        set((state) => {
          const { [transactionId]: _, ...rest } = state.labels
          return { labels: rest }
        }),

      bulkSetLabels: (newLabels) =>
        set((state) => {
          const merged = { ...state.labels }
          for (const [id, label] of Object.entries(newLabels)) {
            if (merged[id]?.source === 'user') continue
            merged[id] = label
          }
          return { labels: merged }
        }),

      correctLabel: (transactionId, storeName, updates) =>
        set((state) => {
          const existing = state.labels[transactionId]
          if (!existing) return state

          const corrected: TransactionLabel = {
            ...existing,
            ...(updates.flow && { flow: updates.flow }),
            ...(updates.category && { category: updates.category }),
            ...(updates.tags && { tags: updates.tags }),
            source: 'user',
            confidence: 1,
          }

          const correction: UserCorrection = {
            storeName,
            userCategory: updates.category ?? existing.category,
            userTags: updates.tags,
          }

          return {
            labels: { ...state.labels, [transactionId]: corrected },
            userCorrections: [...state.userCorrections, correction],
          }
        }),

      getUnlabeledIds: (allIds) => {
        const { labels } = get()
        return allIds.filter((id) => !labels[id])
      },

      getReviewQueue: () => {
        const { labels } = get()
        return Object.entries(labels)
          .filter(([, label]) => label.confidence < REVIEW_THRESHOLD && label.source !== 'user')
          .map(([id]) => id)
      },

      clearAll: () => set({ labels: {}, userCorrections: [] }),
    }),
    { name: 'be-rich-labels' }
  )
)

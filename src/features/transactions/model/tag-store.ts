import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TagCategory } from '@/shared/ui/tag'

export type TagEntry = {
  category: TagCategory
  label: string
}

type TagState = {
  tags: Record<string, TagEntry>
  customCategories: string[]
  setTag: (transactionId: string, entry: TagEntry) => void
  removeTag: (transactionId: string) => void
  addCustomCategory: (name: string) => void
  clearAll: () => void
}

export const DEFAULT_TAG_OPTIONS: TagEntry[] = [
  { category: 'food', label: '식비' },
  { category: 'transport', label: '교통' },
  { category: 'subscription', label: '구독' },
  { category: 'income', label: '소득' },
  { category: 'shopping', label: '쇼핑' },
  { category: 'insurance', label: '보험' },
]

export const useTagStore = create<TagState>()(
  persist(
    (set) => ({
      tags: {},
      customCategories: [],
      setTag: (transactionId, entry) =>
        set((state) => ({ tags: { ...state.tags, [transactionId]: entry } })),
      removeTag: (transactionId) =>
        set((state) => {
          const { [transactionId]: _, ...rest } = state.tags
          return { tags: rest }
        }),
      addCustomCategory: (name) =>
        set((state) => ({
          customCategories: state.customCategories.includes(name)
            ? state.customCategories
            : [...state.customCategories, name],
        })),
      clearAll: () => set({ tags: {}, customCategories: [] }),
    }),
    { name: 'be-rich-tags' }
  )
)

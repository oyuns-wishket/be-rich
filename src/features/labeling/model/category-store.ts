import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_CATEGORIES, type CategoryConfig } from './types'

type CategoryState = {
  categories: CategoryConfig[]
  addCategory: (config: { id: string; label: string; icon?: string }) => void
  removeCategory: (id: string) => void
  getCategoryLabel: (id: string) => string
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,
      addCategory: ({ id, label, icon }) =>
        set((state) => {
          if (state.categories.some((c) => c.id === id)) return state
          return {
            categories: [...state.categories, { id, label, icon, isDefault: false }],
          }
        }),
      removeCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => !(c.id === id && !c.isDefault)),
        })),
      getCategoryLabel: (id) => {
        const cat = get().categories.find((c) => c.id === id)
        return cat?.label ?? id
      },
    }),
    { name: 'be-rich-categories' }
  )
)

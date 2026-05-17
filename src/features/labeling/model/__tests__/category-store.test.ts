import { describe, it, expect, beforeEach } from 'vitest'
import { useCategoryStore } from '../category-store'
import { DEFAULT_CATEGORIES } from '../types'

beforeEach(() => {
  useCategoryStore.setState({ categories: DEFAULT_CATEGORIES })
  localStorage.clear()
})

describe('useCategoryStore', () => {
  it('initializes with 15 default categories', () => {
    const { categories } = useCategoryStore.getState()
    expect(categories).toHaveLength(15)
    expect(categories.every((c) => c.isDefault)).toBe(true)
  })

  it('addCategory appends a custom category', () => {
    useCategoryStore.getState().addCategory({ id: 'pet', label: '반려동물', icon: '🐶' })
    const { categories } = useCategoryStore.getState()
    const pet = categories.find((c) => c.id === 'pet')
    expect(pet).toEqual({ id: 'pet', label: '반려동물', icon: '🐶', isDefault: false })
  })

  it('addCategory rejects duplicate id', () => {
    useCategoryStore.getState().addCategory({ id: 'food', label: '중복', icon: '❌' })
    const { categories } = useCategoryStore.getState()
    expect(categories.filter((c) => c.id === 'food')).toHaveLength(1)
    expect(categories.find((c) => c.id === 'food')?.label).toBe('식비')
  })

  it('removeCategory removes a custom category', () => {
    useCategoryStore.getState().addCategory({ id: 'pet', label: '반려동물' })
    useCategoryStore.getState().removeCategory('pet')
    expect(useCategoryStore.getState().categories.find((c) => c.id === 'pet')).toBeUndefined()
  })

  it('removeCategory does not remove default categories', () => {
    useCategoryStore.getState().removeCategory('food')
    expect(useCategoryStore.getState().categories.find((c) => c.id === 'food')).toBeDefined()
  })

  it('getCategoryLabel returns label for known id', () => {
    expect(useCategoryStore.getState().getCategoryLabel('food')).toBe('식비')
  })

  it('getCategoryLabel returns id for unknown category', () => {
    expect(useCategoryStore.getState().getCategoryLabel('unknown')).toBe('unknown')
  })
})

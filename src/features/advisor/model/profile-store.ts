import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type InvestmentStyle = 'conservative' | 'balanced' | 'aggressive'

export type UserProfile = {
  investmentStyle: InvestmentStyle
  investmentNote: string
  savingsGoalMonthly: number
  budgets: Record<string, number>
  memo: string
}

const DEFAULT_PROFILE: UserProfile = {
  investmentStyle: 'balanced',
  investmentNote: '',
  savingsGoalMonthly: 0,
  budgets: {},
  memo: '',
}

type ProfileState = {
  profile: UserProfile
  updateProfile: (updates: Partial<UserProfile>) => void
  setBudget: (category: string, amount: number) => void
  resetProfile: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      updateProfile: (updates) =>
        set((s) => ({ profile: { ...s.profile, ...updates } })),
      setBudget: (category, amount) =>
        set((s) => ({
          profile: {
            ...s.profile,
            budgets: { ...s.profile.budgets, [category]: amount },
          },
        })),
      resetProfile: () => set({ profile: DEFAULT_PROFILE }),
    }),
    { name: 'be-rich-profile' },
  ),
)

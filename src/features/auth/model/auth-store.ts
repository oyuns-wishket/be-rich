import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type AuthState = {
  pinHash: string | null
  isSetup: boolean
  setPinHash: (hash: string) => void
  clearPinHash: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      pinHash: null,
      isSetup: false,
      setPinHash: (hash: string) => set({ pinHash: hash, isSetup: true }),
      clearPinHash: () => set({ pinHash: null, isSetup: false }),
    }),
    {
      name: 'be-rich-auth',
      partialize: (state) => ({ pinHash: state.pinHash }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isSetup = state.pinHash !== null
        }
      },
    }
  )
)

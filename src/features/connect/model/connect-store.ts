import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ConnectedInstitution = {
  code: string
  name: string
  businessType: 'BK' | 'CD' | 'ST' | 'IS'
}

type ConnectState = {
  connectedId: string | null
  institutions: ConnectedInstitution[]
  setConnectedId: (id: string, institution: ConnectedInstitution) => void
  addInstitution: (institution: ConnectedInstitution) => void
  removeInstitution: (code: string) => void
  clearAll: () => void
}

export const useConnectStore = create<ConnectState>()(
  persist(
    (set) => ({
      connectedId: null,
      institutions: [],
      setConnectedId: (id, institution) =>
        set({ connectedId: id, institutions: [institution] }),
      addInstitution: (institution) =>
        set((state) => ({ institutions: [...state.institutions, institution] })),
      removeInstitution: (code) =>
        set((state) => ({
          institutions: state.institutions.filter((i) => i.code !== code),
        })),
      clearAll: () => set({ connectedId: null, institutions: [] }),
    }),
    { name: 'be-rich-connect' }
  )
)

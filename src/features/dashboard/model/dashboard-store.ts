'use client'

import { create } from 'zustand'
import type { BankAccount, AccountTransaction } from '@/entities/account'
import type { CardTransaction } from '@/entities/card'
import { getInstitution } from '@/shared/config/institutions'

export type UnifiedTransaction = (AccountTransaction | CardTransaction) & {
  domain: 'bank' | 'card'
}

type DashboardState = {
  bankAccounts: BankAccount[]
  transactions: UnifiedTransaction[]
  isLoading: boolean
  error: string | null
  totalBalance: number
  fetchBankData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchCardData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchAll: (connectedId: string, bankOrgs: string[], cardOrgs: string[]) => Promise<void>
  clear: () => void
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  bankAccounts: [],
  transactions: [],
  isLoading: false,
  error: null,
  totalBalance: 0,

  fetchBankData: async (connectedId, organizations) => {
    const allAccounts: BankAccount[] = []
    const allTransactions: UnifiedTransaction[] = []

    for (const org of organizations) {
      const inst = getInstitution(org)
      const orgName = inst?.name ?? org

      const accountRes = await fetch('/api/codef/bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: org, type: 'accounts' }),
      })

      if (accountRes.ok) {
        const { accounts } = await accountRes.json()
        for (const acc of accounts ?? []) {
          allAccounts.push({
            organization: org,
            organizationName: orgName,
            account: acc.resAccount,
            accountDisplay: acc.resAccountDisplay ?? acc.resAccount,
            balance: Number(acc.resAccountBalance) || 0,
            nickname: acc.resAccountNickName ?? acc.resAccountName ?? '',
          })

          const txRes = await fetch('/api/codef/bank', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              connectedId,
              organization: org,
              type: 'transactions',
              account: acc.resAccount,
            }),
          })

          if (txRes.ok) {
            const { transactions } = await txRes.json()
            for (const tx of transactions ?? []) {
              const outAmt = Number(tx.resAccountOut) || 0
              const inAmt = Number(tx.resAccountIn) || 0
              const amount = inAmt > 0 ? inAmt : -outAmt

              allTransactions.push({
                id: `bank-${org}-${acc.resAccount}-${tx.resAccountTrDate}-${tx.resAccountTrTime ?? ''}-${amount}`,
                date: tx.resAccountTrDate,
                time: tx.resAccountTrTime ?? '',
                description: tx.resAccountDesc1 ?? tx.resAccountDesc2 ?? '',
                amount,
                balance: Number(tx.resAfterTranBalance) || 0,
                organization: org,
                organizationName: orgName,
                domain: 'bank' as const,
              })
            }
          }
        }
      }
    }

    const totalBalance = allAccounts.reduce((sum, a) => sum + a.balance, 0)

    set((state) => ({
      bankAccounts: allAccounts,
      transactions: [...state.transactions.filter((t) => t.domain !== 'bank'), ...allTransactions],
      totalBalance: totalBalance + state.transactions.filter((t) => t.domain === 'card').reduce((s, t) => s + t.amount, 0),
    }))
  },

  fetchCardData: async (connectedId, organizations) => {
    const allTransactions: UnifiedTransaction[] = []

    for (const org of organizations) {
      const inst = getInstitution(org)
      const orgName = inst?.name ?? org

      const res = await fetch('/api/codef/card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: org }),
      })

      if (res.ok) {
        const { approvals } = await res.json()
        for (const ap of approvals ?? []) {
          allTransactions.push({
            id: `card-${org}-${ap.resUsedDate}-${ap.resUsedTime ?? ''}-${ap.resUsedAmount}`,
            date: ap.resUsedDate,
            time: ap.resUsedTime ?? '',
            storeName: ap.resMemberStoreName ?? '',
            amount: -(Number(ap.resUsedAmount) || 0),
            cardName: ap.resCardName ?? '',
            installment: ap.resInstallmentCount ?? '0',
            organization: org,
            organizationName: orgName,
            domain: 'card' as const,
          })
        }
      }
    }

    set((state) => ({
      transactions: [...state.transactions.filter((t) => t.domain !== 'card'), ...allTransactions],
    }))
  },

  fetchAll: async (connectedId, bankOrgs, cardOrgs) => {
    set({ isLoading: true, error: null })
    try {
      const store = get()
      await Promise.all([
        bankOrgs.length > 0 ? store.fetchBankData(connectedId, bankOrgs) : Promise.resolve(),
        cardOrgs.length > 0 ? store.fetchCardData(connectedId, cardOrgs) : Promise.resolve(),
      ])
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '데이터 조회 중 오류가 발생했습니다.' })
    } finally {
      set({ isLoading: false })
    }
  },

  clear: () => set({ bankAccounts: [], transactions: [], isLoading: false, error: null, totalBalance: 0 }),
}))

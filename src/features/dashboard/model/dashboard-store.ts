'use client'

import { create } from 'zustand'
import type { BankAccount, AccountTransaction } from '@/entities/account'
import type { CardTransaction } from '@/entities/card'
import type { SecuritiesAccountSummary } from '@/entities/security'
import type { InsuranceContractSummary } from '@/entities/insurance'
import { getInstitution } from '@/shared/config/institutions'

export type UnifiedTransaction = (AccountTransaction | CardTransaction) & {
  domain: 'bank' | 'card'
}

type DashboardState = {
  bankAccounts: BankAccount[]
  securitiesAccounts: SecuritiesAccountSummary[]
  insuranceContracts: InsuranceContractSummary[]
  transactions: UnifiedTransaction[]
  isLoading: boolean
  error: string | null
  totalBalance: number
  securitiesTotal: number
  insuranceTotal: number
  fetchBankData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchCardData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchSecuritiesData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchInsuranceData: (connectedId: string, organizations: string[]) => Promise<void>
  fetchAll: (connectedId: string, orgsByType: Record<string, string[]>) => Promise<void>
  clear: () => void
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  bankAccounts: [],
  securitiesAccounts: [],
  insuranceContracts: [],
  transactions: [],
  isLoading: false,
  error: null,
  totalBalance: 0,
  securitiesTotal: 0,
  insuranceTotal: 0,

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

    const bankTotal = allAccounts.reduce((sum, a) => sum + a.balance, 0)
    set((state) => ({
      bankAccounts: allAccounts,
      transactions: [...state.transactions.filter((t) => t.domain !== 'bank'), ...allTransactions],
      totalBalance: bankTotal + state.securitiesTotal + state.insuranceTotal,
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

  fetchSecuritiesData: async (connectedId, organizations) => {
    const allAccounts: SecuritiesAccountSummary[] = []

    for (const org of organizations) {
      const inst = getInstitution(org)
      const orgName = inst?.name ?? org

      const res = await fetch('/api/codef/securities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: org }),
      })

      if (res.ok) {
        const { accounts } = await res.json()
        for (const acc of accounts ?? []) {
          allAccounts.push({
            organization: org,
            organizationName: orgName,
            account: acc.resAccount ?? '',
            accountName: acc.resAccountName ?? '',
            totalEvaluation: Number(acc.resTotalEvalAmt) || 0,
            totalBalance: Number(acc.resTotalBalance ?? acc.resAccountBalance) || 0,
            profitRate: Number(acc.resTotalProfitRate) || 0,
            profitAmount: Number(acc.resTotalProfitAmt) || 0,
            domain: 'securities' as const,
          })
        }
      }
    }

    const securitiesTotal = allAccounts.reduce((sum, a) => sum + a.totalEvaluation, 0)
    set((state) => ({
      securitiesAccounts: allAccounts,
      securitiesTotal,
      totalBalance: state.bankAccounts.reduce((s, a) => s + a.balance, 0) + securitiesTotal + state.insuranceTotal,
    }))
  },

  fetchInsuranceData: async (connectedId, organizations) => {
    const allContracts: InsuranceContractSummary[] = []

    for (const org of organizations) {
      const inst = getInstitution(org)
      const orgName = inst?.name ?? org

      const res = await fetch('/api/codef/insurance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectedId, organization: org }),
      })

      if (res.ok) {
        const { contracts } = await res.json()
        for (const ct of contracts ?? []) {
          allContracts.push({
            organization: org,
            organizationName: orgName,
            contractNo: ct.resContractNo ?? '',
            productName: ct.resProductName ?? '',
            status: ct.resContractStatus ?? '',
            paidAmount: Number(ct.resPaidAmount) || 0,
            refundAmount: Number(ct.resRefundAmount) || 0,
            monthlyPremium: Number(ct.resMonthlyPremium) || 0,
            contractDate: ct.resContractDate ?? '',
            expiryDate: ct.resExpiryDate ?? '',
            domain: 'insurance' as const,
          })
        }
      }
    }

    const insuranceTotal = allContracts.reduce((sum, c) => sum + c.refundAmount, 0)
    set((state) => ({
      insuranceContracts: allContracts,
      insuranceTotal,
      totalBalance: state.bankAccounts.reduce((s, a) => s + a.balance, 0) + state.securitiesTotal + insuranceTotal,
    }))
  },

  fetchAll: async (connectedId, orgsByType) => {
    set({ isLoading: true, error: null })
    try {
      const store = get()
      const promises: Promise<void>[] = []
      if (orgsByType.BK?.length) promises.push(store.fetchBankData(connectedId, orgsByType.BK))
      if (orgsByType.CD?.length) promises.push(store.fetchCardData(connectedId, orgsByType.CD))
      if (orgsByType.ST?.length) promises.push(store.fetchSecuritiesData(connectedId, orgsByType.ST))
      if (orgsByType.IS?.length) promises.push(store.fetchInsuranceData(connectedId, orgsByType.IS))
      await Promise.all(promises)
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '데이터 조회 중 오류가 발생했습니다.' })
    } finally {
      set({ isLoading: false })
    }
  },

  clear: () => set({
    bankAccounts: [],
    securitiesAccounts: [],
    insuranceContracts: [],
    transactions: [],
    isLoading: false,
    error: null,
    totalBalance: 0,
    securitiesTotal: 0,
    insuranceTotal: 0,
  }),
}))

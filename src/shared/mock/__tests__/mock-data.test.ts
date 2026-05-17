import { describe, it, expect } from 'vitest'
import { getMockBankAccounts, getMockBankTransactions } from '../bank'
import { getMockCardApprovals } from '../card'
import { getMockSecuritiesAccounts } from '../securities'
import { getMockInsuranceContracts } from '../insurance'
import { generateMockLabels } from '../labels'

describe('mock data', () => {
  it('bank accounts has 2 accounts', () => {
    expect(getMockBankAccounts()).toHaveLength(2)
  })

  it('bank transactions has 45 records (15 per month × 3)', () => {
    expect(getMockBankTransactions()).toHaveLength(45)
  })

  it('bank transactions all have _id field', () => {
    const txs = getMockBankTransactions()
    for (const tx of txs) {
      expect(tx._id).toBeDefined()
      expect(typeof tx._id).toBe('string')
      expect((tx._id as string).startsWith('bank-')).toBe(true)
    }
  })

  it('card approvals has 210 records (70 per month × 3)', () => {
    expect(getMockCardApprovals()).toHaveLength(210)
  })

  it('card approvals all have _id field', () => {
    const approvals = getMockCardApprovals()
    for (const ap of approvals) {
      expect(ap._id).toBeDefined()
      expect((ap._id as string).startsWith('card-')).toBe(true)
    }
  })

  it('securities has 1 account', () => {
    expect(getMockSecuritiesAccounts()).toHaveLength(1)
  })

  it('insurance has 2 contracts', () => {
    expect(getMockInsuranceContracts()).toHaveLength(2)
  })

  it('labels exist for every bank and card transaction', () => {
    const labels = generateMockLabels()
    const bankIds = getMockBankTransactions().map((tx) => tx._id as string)
    const cardIds = getMockCardApprovals().map((ap) => ap._id as string)
    const allIds = [...bankIds, ...cardIds]

    for (const id of allIds) {
      expect(labels[id]).toBeDefined()
      expect(labels[id].flow).toBeDefined()
      expect(labels[id].category).toBeDefined()
      expect(labels[id].source).toBe('ai')
    }
  })

  it('total mock label count equals bank + card transactions', () => {
    const labels = generateMockLabels()
    const expectedCount = getMockBankTransactions().length + getMockCardApprovals().length
    expect(Object.keys(labels)).toHaveLength(expectedCount)
  })
})

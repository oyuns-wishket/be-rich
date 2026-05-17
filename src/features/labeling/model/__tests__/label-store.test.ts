import { describe, it, expect, beforeEach } from 'vitest'
import { useLabelStore } from '../label-store'
import type { TransactionLabel } from '../types'

const LABEL_A: TransactionLabel = {
  flow: 'variable-expense',
  category: 'food',
  tags: ['점심'],
  confidence: 0.92,
  source: 'ai',
}

const LABEL_B: TransactionLabel = {
  flow: 'fixed-expense',
  category: 'subscription',
  tags: ['넷플릭스'],
  confidence: 0.99,
  source: 'ai',
}

beforeEach(() => {
  useLabelStore.setState({ labels: {}, userCorrections: [] })
  localStorage.clear()
})

describe('useLabelStore', () => {
  it('starts with no labels', () => {
    expect(useLabelStore.getState().labels).toEqual({})
  })

  it('setLabel assigns a label to a transaction', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    expect(useLabelStore.getState().labels['tx-1']).toEqual(LABEL_A)
  })

  it('removeLabel removes a label', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().removeLabel('tx-1')
    expect(useLabelStore.getState().labels['tx-1']).toBeUndefined()
  })

  it('bulkSetLabels sets multiple labels at once', () => {
    useLabelStore.getState().bulkSetLabels({ 'tx-1': LABEL_A, 'tx-2': LABEL_B })
    const { labels } = useLabelStore.getState()
    expect(labels['tx-1']).toEqual(LABEL_A)
    expect(labels['tx-2']).toEqual(LABEL_B)
  })

  it('bulkSetLabels does not overwrite existing user labels', () => {
    const userLabel: TransactionLabel = { ...LABEL_A, source: 'user' }
    useLabelStore.getState().setLabel('tx-1', userLabel)
    useLabelStore.getState().bulkSetLabels({ 'tx-1': LABEL_B })
    expect(useLabelStore.getState().labels['tx-1']).toEqual(userLabel)
  })

  it('correctLabel updates label, sets source to user, and records correction', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().correctLabel('tx-1', '스타벅스 강남점', {
      category: 'cafe',
      tags: ['카페', '데이트'],
    })
    const label = useLabelStore.getState().labels['tx-1']
    expect(label?.category).toBe('cafe')
    expect(label?.tags).toEqual(['카페', '데이트'])
    expect(label?.source).toBe('user')
    expect(label?.confidence).toBe(1)
    const corrections = useLabelStore.getState().userCorrections
    expect(corrections).toHaveLength(1)
    expect(corrections[0].storeName).toBe('스타벅스 강남점')
    expect(corrections[0].userCategory).toBe('cafe')
  })

  it('getUnlabeledIds returns ids without labels', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    const unlabeled = useLabelStore.getState().getUnlabeledIds(['tx-1', 'tx-2', 'tx-3'])
    expect(unlabeled).toEqual(['tx-2', 'tx-3'])
  })

  it('getReviewQueue returns labels with confidence below threshold', () => {
    const lowConf: TransactionLabel = { ...LABEL_A, confidence: 0.5 }
    useLabelStore.getState().setLabel('tx-1', lowConf)
    useLabelStore.getState().setLabel('tx-2', LABEL_B)
    const queue = useLabelStore.getState().getReviewQueue()
    expect(queue).toEqual(['tx-1'])
  })

  it('clearAll resets labels and corrections', () => {
    useLabelStore.getState().setLabel('tx-1', LABEL_A)
    useLabelStore.getState().correctLabel('tx-1', 'test', { category: 'cafe' })
    useLabelStore.getState().clearAll()
    expect(useLabelStore.getState().labels).toEqual({})
    expect(useLabelStore.getState().userCorrections).toEqual([])
  })
})

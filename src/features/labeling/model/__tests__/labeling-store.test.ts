import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useLabelingStore, createBatches } from '../labeling-store'
import { useLabelStore } from '../label-store'

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

function makeTx(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    date: '20260515',
    domain: 'card' as const,
    storeName: '스타벅스',
    amount: -5500,
    organization: '0306',
    organizationName: '신한카드',
    ...overrides,
  }
}

describe('useLabelingStore', () => {
  beforeEach(() => {
    useLabelingStore.getState().reset()
    useLabelStore.getState().clearAll()
    fetchMock.mockReset()
  })

  it('starts in idle status', () => {
    expect(useLabelingStore.getState().status).toBe('idle')
  })

  it('batches items correctly', () => {
    const ids = Array.from({ length: 60 }, (_, i) => `tx-${i}`)
    const batches = createBatches(ids, 25)
    expect(batches).toHaveLength(3)
    expect(batches[0]).toHaveLength(25)
    expect(batches[1]).toHaveLength(25)
    expect(batches[2]).toHaveLength(10)
  })

  it('batches single item', () => {
    const batches = createBatches(['a'], 25)
    expect(batches).toHaveLength(1)
    expect(batches[0]).toEqual(['a'])
  })

  it('rejects concurrent autoLabel calls', async () => {
    fetchMock.mockImplementation(() =>
      new Promise((resolve) =>
        setTimeout(() => resolve({
          ok: true,
          json: () => Promise.resolve({ labels: [{ id: 'tx-1', flow: 'variable-expense', category: 'cafe', tags: [], confidence: 0.9 }] }),
        }), 50)
      )
    )

    const p1 = useLabelingStore.getState().autoLabel([makeTx('tx-1')])
    const p2 = useLabelingStore.getState().autoLabel([makeTx('tx-2')])
    await Promise.all([p1, p2])

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('runs auto-label and stores results', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          labels: [
            { id: 'tx-1', flow: 'variable-expense', category: 'cafe', tags: ['카페'], confidence: 0.95 },
          ],
        }),
    })

    await useLabelingStore.getState().autoLabel([makeTx('tx-1')])

    expect(useLabelingStore.getState().status).toBe('done')
    const label = useLabelStore.getState().labels['tx-1']
    expect(label).toBeDefined()
    expect(label.category).toBe('cafe')
    expect(label.source).toBe('ai')
    expect(label.confidence).toBe(0.95)
  })

  it('skips already-labeled transactions', async () => {
    useLabelStore.getState().setLabel('tx-1', {
      flow: 'variable-expense',
      category: 'food',
      tags: [],
      confidence: 1,
      source: 'user',
    })

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          labels: [
            { id: 'tx-2', flow: 'variable-expense', category: 'food', tags: ['패스트푸드'], confidence: 0.9 },
          ],
        }),
    })

    await useLabelingStore.getState().autoLabel([makeTx('tx-1'), makeTx('tx-2')])

    expect(useLabelStore.getState().labels['tx-1'].source).toBe('user')
    expect(useLabelStore.getState().labels['tx-2'].source).toBe('ai')
  })

  it('sets done when all already labeled', async () => {
    useLabelStore.getState().setLabel('tx-1', {
      flow: 'variable-expense',
      category: 'food',
      tags: [],
      confidence: 1,
      source: 'user',
    })

    await useLabelingStore.getState().autoLabel([makeTx('tx-1')])

    expect(useLabelingStore.getState().status).toBe('done')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('sets error status on API failure', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ error: 'Internal server error' }),
    })

    await useLabelingStore.getState().autoLabel([makeTx('tx-1')])

    expect(useLabelingStore.getState().status).toBe('error')
    expect(useLabelingStore.getState().error).toBe('Internal server error')
  })

  it('handles multiple batches', async () => {
    const transactions = Array.from({ length: 30 }, (_, i) => makeTx(`tx-${i}`))

    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            labels: Array.from({ length: 25 }, (_, i) => ({
              id: `tx-${i}`,
              flow: 'variable-expense',
              category: 'cafe',
              tags: [],
              confidence: 0.9,
            })),
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            labels: Array.from({ length: 5 }, (_, i) => ({
              id: `tx-${25 + i}`,
              flow: 'variable-expense',
              category: 'cafe',
              tags: [],
              confidence: 0.9,
            })),
          }),
      })

    await useLabelingStore.getState().autoLabel(transactions)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(useLabelingStore.getState().status).toBe('done')
    expect(useLabelingStore.getState().progress).toEqual({ completed: 30, total: 30 })
    expect(Object.keys(useLabelStore.getState().labels)).toHaveLength(30)
  })

  it('resets state correctly', () => {
    useLabelingStore.setState({ status: 'error', error: 'test', progress: { completed: 5, total: 10 } })
    useLabelingStore.getState().reset()

    expect(useLabelingStore.getState().status).toBe('idle')
    expect(useLabelingStore.getState().error).toBeNull()
    expect(useLabelingStore.getState().progress).toEqual({ completed: 0, total: 0 })
  })
})

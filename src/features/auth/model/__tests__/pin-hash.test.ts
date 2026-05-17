import { describe, it, expect } from 'vitest'
import { hashPin, verifyPin } from '../pin-hash'

describe('hashPin', () => {
  it('returns a hex string of length 64 (SHA-256)', async () => {
    const hash = await hashPin('123456')
    expect(typeof hash).toBe('string')
    expect(hash).toHaveLength(64)
    expect(hash).toMatch(/^[0-9a-f]+$/)
  })

  it('produces the same hash for the same PIN', async () => {
    const h1 = await hashPin('123456')
    const h2 = await hashPin('123456')
    expect(h1).toBe(h2)
  })

  it('produces different hashes for different PINs', async () => {
    const h1 = await hashPin('123456')
    const h2 = await hashPin('654321')
    expect(h1).not.toBe(h2)
  })
})

describe('verifyPin', () => {
  it('returns true when PIN matches its hash', async () => {
    const hash = await hashPin('999999')
    expect(await verifyPin('999999', hash)).toBe(true)
  })

  it('returns false when PIN does not match', async () => {
    const hash = await hashPin('999999')
    expect(await verifyPin('000000', hash)).toBe(false)
  })
})

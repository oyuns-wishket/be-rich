import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '../auth-store'

beforeEach(() => {
  useAuthStore.setState({ pinHash: null })
  localStorage.clear()
})

describe('useAuthStore', () => {
  it('starts with no PIN hash (not set up)', () => {
    const { pinHash, isSetup } = useAuthStore.getState()
    expect(pinHash).toBeNull()
    expect(isSetup).toBe(false)
  })

  it('setPinHash stores the hash and marks isSetup true', () => {
    useAuthStore.getState().setPinHash('abc123hash')
    const { pinHash, isSetup } = useAuthStore.getState()
    expect(pinHash).toBe('abc123hash')
    expect(isSetup).toBe(true)
  })

  it('clearPinHash removes the hash and marks isSetup false', () => {
    useAuthStore.getState().setPinHash('abc123hash')
    useAuthStore.getState().clearPinHash()
    const { pinHash, isSetup } = useAuthStore.getState()
    expect(pinHash).toBeNull()
    expect(isSetup).toBe(false)
  })
})

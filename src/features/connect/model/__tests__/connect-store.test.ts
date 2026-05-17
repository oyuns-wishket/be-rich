import { describe, it, expect, beforeEach } from 'vitest'
import { useConnectStore } from '../connect-store'

beforeEach(() => {
  useConnectStore.setState({ connectedId: null, institutions: [] })
  localStorage.clear()
})

describe('useConnectStore', () => {
  it('starts with no connected accounts', () => {
    const { connectedId, institutions } = useConnectStore.getState()
    expect(connectedId).toBeNull()
    expect(institutions).toEqual([])
  })

  it('setConnectedId stores the id and adds institution', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    const { connectedId, institutions } = useConnectStore.getState()
    expect(connectedId).toBe('test-id')
    expect(institutions).toHaveLength(1)
    expect(institutions[0].code).toBe('0004')
  })

  it('addInstitution appends to existing list', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().addInstitution({ code: '0088', name: '신한은행', businessType: 'BK' })
    expect(useConnectStore.getState().institutions).toHaveLength(2)
  })

  it('removeInstitution removes by code', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().addInstitution({ code: '0088', name: '신한은행', businessType: 'BK' })
    useConnectStore.getState().removeInstitution('0004')
    expect(useConnectStore.getState().institutions).toHaveLength(1)
    expect(useConnectStore.getState().institutions[0].code).toBe('0088')
  })

  it('clearAll resets everything', () => {
    useConnectStore.getState().setConnectedId('test-id', { code: '0004', name: 'KB국민은행', businessType: 'BK' })
    useConnectStore.getState().clearAll()
    expect(useConnectStore.getState().connectedId).toBeNull()
    expect(useConnectStore.getState().institutions).toEqual([])
  })
})

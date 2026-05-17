import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSet = vi.fn()
const mockDelete = vi.fn()
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    set: mockSet,
    delete: mockDelete,
  })),
}))

const { POST, DELETE } = await import('../route')

describe('POST /api/auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 400 when body is missing required fields', async () => {
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      body: JSON.stringify({}),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 401 when PIN does not match hash', async () => {
    const correctHash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      body: JSON.stringify({ pin: '000000', pinHash: correctHash }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
  })

  it('returns 200 and sets session cookie when PIN matches hash', async () => {
    const pinHash = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'
    const req = new Request('http://localhost/api/auth', {
      method: 'POST',
      body: JSON.stringify({ pin: '123456', pinHash }),
      headers: { 'Content-Type': 'application/json' },
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(mockSet).toHaveBeenCalledWith(
      'be-rich-session',
      expect.any(String),
      expect.objectContaining({ httpOnly: true, path: '/' })
    )
  })
})

describe('DELETE /api/auth', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 200 and deletes session cookie', async () => {
    const req = new Request('http://localhost/api/auth', { method: 'DELETE' })
    const res = await DELETE(req)
    expect(res.status).toBe(200)
    expect(mockDelete).toHaveBeenCalledWith('be-rich-session')
  })
})

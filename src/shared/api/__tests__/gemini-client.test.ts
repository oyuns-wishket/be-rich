import { describe, it, expect, vi, beforeEach } from 'vitest'

const fetchMock = vi.fn()
vi.stubGlobal('fetch', fetchMock)

describe('geminiGenerateContent', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubEnv('GEMINI_API_KEY', 'test-api-key')
    vi.resetModules()
  })

  it('sends correct request to Gemini API', async () => {
    const { geminiGenerateContent } = await import('../gemini-client')

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        candidates: [{
          content: { parts: [{ text: '{"labels":[]}' }] },
        }],
      }),
    })

    const result = await geminiGenerateContent('system prompt', 'user prompt')

    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toContain('gemini-2.0-flash')
    expect(url).not.toContain('key=')
    expect(options.method).toBe('POST')
    expect(options.headers['x-goog-api-key']).toBe('test-api-key')
    expect(options.signal).toBeDefined()

    const body = JSON.parse(options.body)
    expect(body.system_instruction.parts[0].text).toBe('system prompt')
    expect(body.contents[0].parts[0].text).toBe('user prompt')
    expect(body.generationConfig.responseMimeType).toBe('application/json')
    expect(body.generationConfig.temperature).toBe(0.1)
    expect(result).toBe('{"labels":[]}')
  })

  it('throws on missing API key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')
    vi.resetModules()
    const { geminiGenerateContent } = await import('../gemini-client')

    await expect(geminiGenerateContent('sys', 'usr')).rejects.toThrow('GEMINI_API_KEY')
  })

  it('throws on non-ok response', async () => {
    const { geminiGenerateContent } = await import('../gemini-client')

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      text: () => Promise.resolve('Rate limited'),
    })

    await expect(geminiGenerateContent('sys', 'usr')).rejects.toThrow('429')
  })

  it('throws on empty response candidates', async () => {
    const { geminiGenerateContent } = await import('../gemini-client')

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ candidates: [] }),
    })

    await expect(geminiGenerateContent('sys', 'usr')).rejects.toThrow('empty response')
  })
})

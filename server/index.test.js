import { describe, expect, it, vi } from 'vitest'
import worker from './index'

describe('Sites asset worker', () => {
  it('serves index.html directly for React Router document routes', async () => {
    const fetch = vi.fn(async request => new Response(request.url, { status: 200 }))
    const request = new Request('https://example.com/auth?mode=signup', { headers: { accept: 'text/html' } })
    const response = await worker.fetch(request, { ASSETS: { fetch } })
    expect(await response.text()).toBe('https://example.com/')
    expect(fetch).toHaveBeenCalledOnce()
  })
})

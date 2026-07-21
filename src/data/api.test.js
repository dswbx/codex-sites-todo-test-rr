import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'

describe('API errors', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('preserves 401 status so expired sessions can be cleared', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'Please sign in again.' }, { status: 401 })))
    await expect(api.todos('expired-token')).rejects.toMatchObject({ message: 'Please sign in again.', status: 401 })
  })
})

import { http, HttpResponse, delay } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { API, server } from '@/test/server'
import { apiClient, setAuthFailureHandler } from './apiClient'
import { tokenStorage } from './tokenStorage'

describe('apiClient errors', () => {
  it.each([
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [500, 'SERVER_ERROR'],
  ])('turns HTTP %i into an ApiError with code %s', async (status, code) => {
    server.use(http.get(`${API}/thing`, () => HttpResponse.json({ message: 'x' }, { status })))
    await expect(apiClient.get('/thing', { skipAuthRefresh: true })).rejects.toMatchObject({
      name: 'ApiError',
      status,
      code,
    })
  })

  it('reports a network failure as NETWORK_ERROR', async () => {
    server.use(http.get(`${API}/thing`, () => HttpResponse.error()))
    await expect(apiClient.get('/thing')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: null,
    })
  })
})

describe('token refresh', () => {
  let refreshCalls
  let validToken

  beforeEach(() => {
    refreshCalls = 0
    validToken = 'new-token'
    tokenStorage.setTokens({ accessToken: 'expired-token', refreshToken: 'refresh-1' })
    server.use(
      http.post(`${API}/auth/refresh`, async () => {
        refreshCalls++
        await delay(20)
        return HttpResponse.json({ accessToken: 'new-token', refreshToken: 'refresh-2' })
      }),
      http.get(`${API}/data`, ({ request }) =>
        request.headers.get('Authorization') === `Bearer ${validToken}`
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({ message: 'expired' }, { status: 401 }),
      ),
    )
  })

  it('refreshes ONCE for many parallel 401s and replays every request', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => apiClient.get('/data')))
    expect(results.map((response) => response.data.ok)).toEqual([true, true, true, true, true])
    expect(refreshCalls).toBe(1)
    expect(tokenStorage.getAccessToken()).toBe('new-token')
  })

  it('retries only once, so a still-failing request cannot loop forever', async () => {
    validToken = 'never-valid'
    await expect(apiClient.get('/data')).rejects.toMatchObject({ code: 'UNAUTHORIZED' })
    expect(refreshCalls).toBe(1)
  })

  it('ends the session once when the refresh itself fails', async () => {
    const onAuthFailure = vi.fn()
    setAuthFailureHandler(onAuthFailure)
    server.use(
      http.post(`${API}/auth/refresh`, () => HttpResponse.json({ message: 'no' }, { status: 403 })),
    )

    await Promise.allSettled([
      apiClient.get('/data'),
      apiClient.get('/data'),
      apiClient.get('/data'),
    ])

    expect(onAuthFailure).toHaveBeenCalledTimes(1)
    expect(tokenStorage.getAccessToken()).toBeNull()
    setAuthFailureHandler(() => {})
  })
})

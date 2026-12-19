import { StrictMode } from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API, server } from '@/test/server'
import { useInfiniteOrders } from './useInfiniteOrders'

describe('useInfiniteOrders', () => {
  it('loads the first page under StrictMode (mount → unmount → mount)', async () => {
    // Regression test: the first version stayed on skeletons forever in development.
    server.use(
      http.get(`${API}/carts`, () =>
        HttpResponse.json({
          carts: [
            { id: 1, total: 10 },
            { id: 2, total: 20 },
          ],
          total: 2,
        }),
      ),
    )
    const { result } = renderHook(() => useInfiniteOrders(), { wrapper: StrictMode })

    await waitFor(() => expect(result.current.orders).toHaveLength(2))
    expect(result.current.status).toBe('idle')
    expect(result.current.hasMore).toBe(false)
  })
})

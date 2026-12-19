import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useFetch } from './useFetch'

// A fetcher whose responses we resolve by hand, in any order.
function controllableFetcher() {
  const calls = []
  const fetcher = ({ signal }, query) =>
    new Promise((resolve) => {
      calls.push({ query, signal, resolve })
    })
  return { calls, fetcher }
}

describe('useFetch', () => {
  it('ignores a slow old response that arrives after a newer one (race condition)', async () => {
    const { calls, fetcher } = controllableFetcher()
    const { result, rerender } = renderHook(
      ({ query }) => useFetch((options) => fetcher(options, query), [query]),
      {
        initialProps: { query: 'jo' },
      },
    )

    rerender({ query: 'joh' })
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[0].signal.aborted).toBe(true) // the old request was cancelled

    await act(async () => calls[1].resolve('results for joh'))
    await act(async () => calls[0].resolve('results for jo')) // arrives LAST
    expect(result.current.data).toBe('results for joh')
  })

  it('keeps old data while refetching and exposes refetch()', async () => {
    let count = 0
    const { result } = renderHook(() => useFetch(async () => ++count, []))
    await waitFor(() => expect(result.current.data).toBe(1))
    expect(result.current.isLoading).toBe(false)

    act(() => result.current.refetch())
    expect(result.current.data).toBe(1) // still visible during the refetch
    expect(result.current.isFetching).toBe(true)
    await waitFor(() => expect(result.current.data).toBe(2))
  })

  it('reports errors', async () => {
    const { result } = renderHook(() => useFetch(async () => Promise.reject(new Error('boom')), []))
    await waitFor(() => expect(result.current.error?.message).toBe('boom'))
  })
})

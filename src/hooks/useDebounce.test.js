import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce } from './useDebounce'

describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('only publishes the value after it stops changing', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: 'j' },
    })

    rerender({ value: 'jo' })
    act(() => vi.advanceTimersByTime(300))
    rerender({ value: 'joh' }) // typing again restarts the timer
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('j') // 600 ms passed, but never 400 ms of silence

    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe('joh')
  })
})

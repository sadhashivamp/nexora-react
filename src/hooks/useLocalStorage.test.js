import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage } from './useLocalStorage'

describe('useLocalStorage', () => {
  it('starts with the initial value and persists updates as JSON', () => {
    const { result } = renderHook(() => useLocalStorage('prefs', { inApp: true }))
    expect(result.current[0]).toEqual({ inApp: true })

    act(() => result.current[1]((current) => ({ ...current, inApp: false })))
    expect(result.current[0]).toEqual({ inApp: false })
    expect(JSON.parse(localStorage.getItem('prefs'))).toEqual({ inApp: false })
  })

  it('keeps two hooks using the same key in sync', () => {
    const first = renderHook(() => useLocalStorage('shared', 0))
    const second = renderHook(() => useLocalStorage('shared', 0))
    act(() => first.result.current[1](5))
    expect(second.result.current[0]).toBe(5)
  })

  it('reads an old plain-text value instead of crashing', () => {
    localStorage.setItem('nexora-theme', 'dark')
    const { result } = renderHook(() => useLocalStorage('nexora-theme', 'system'))
    expect(result.current[0]).toBe('dark')
  })
})

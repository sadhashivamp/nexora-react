import { describe, expect, it } from 'vitest'
import { ELLIPSIS, getPageRange } from './pagination'

describe('getPageRange', () => {
  it('shows every page when there are few', () => {
    expect(getPageRange(1, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('always returns 7 slots for long ranges, so the bar never changes width', () => {
    for (let page = 1; page <= 20; page++) {
      expect(getPageRange(page, 20)).toHaveLength(7)
    }
  })

  it('puts ellipses on both sides in the middle', () => {
    expect(getPageRange(10, 20)).toEqual([1, ELLIPSIS, 9, 10, 11, ELLIPSIS, 20])
  })

  it('always includes the current, first and last page', () => {
    for (let page = 1; page <= 20; page++) {
      const range = getPageRange(page, 20)
      expect(range).toContain(page)
      expect(range[0]).toBe(1)
      expect(range.at(-1)).toBe(20)
    }
  })
})

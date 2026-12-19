import { useState } from 'react'

/**
 * Windowing for long lists: render only the rows inside the viewport (+ a few extra),
 * inside a spacer as tall as the full list, so the scrollbar still looks right.
 * 10,000 rows -> about 20 DOM rows at any time.
 */
export function useVirtualList({ count, rowHeight, viewportHeight, overscan = 6 }) {
  const [scrollTop, setScrollTop] = useState(0)

  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2
  const end = Math.min(count, start + visibleCount)

  return {
    start,
    end,
    totalHeight: count * rowHeight,
    offsetY: start * rowHeight, // where the first rendered row sits inside the spacer
    onScroll: (event) => setScrollTop(event.currentTarget.scrollTop),
  }
}

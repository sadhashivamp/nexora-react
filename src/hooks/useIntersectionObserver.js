import { useCallback, useEffect, useRef } from 'react'

/**
 * Returns a ref callback. When the element scrolls into view, `onIntersect` is called.
 * Used for infinite scroll: put the ref on a "sentinel" element at the end of the list.
 */
export function useIntersectionObserver(
  onIntersect,
  { enabled = true, rootMargin = '200px' } = {},
) {
  const observerRef = useRef(null)
  const callbackRef = useRef(onIntersect)
  useEffect(() => {
    callbackRef.current = onIntersect
  })

  // A ref callback runs when the element mounts (node) and unmounts (null).
  return useCallback(
    (node) => {
      observerRef.current?.disconnect()
      if (!node || !enabled) return

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) callbackRef.current()
        },
        // rootMargin: start loading a bit BEFORE the user reaches the bottom.
        { rootMargin },
      )
      observerRef.current.observe(node)
    },
    [enabled, rootMargin],
  )
}

import { useEffect, useRef } from 'react'

/**
 * Calls `handler` when a pointer press happens outside `ref.current`.
 * Used by dropdowns and popovers. `enabled` lets callers listen only while open.
 */
export function useClickOutside(ref, handler, enabled = true) {
  // "Latest ref" pattern: always call the newest handler without re-subscribing every render.
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    if (!enabled) return

    function handlePointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        handlerRef.current(event)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [ref, enabled])
}

import { useEffect, useRef } from 'react'

/**
 * setInterval that always calls the LATEST callback (no stale closure) and is cleared on
 * unmount. Pass `null` as the delay to pause it.
 * A plain setInterval inside useEffect would either capture old state, or be torn down and
 * re-created on every render.
 */
export function useInterval(callback, delay) {
  const callbackRef = useRef(callback)
  useEffect(() => {
    callbackRef.current = callback
  })

  useEffect(() => {
    if (delay === null) return undefined
    const id = setInterval(() => callbackRef.current(), delay)
    return () => clearInterval(id) // forgetting this is a classic memory leak
  }, [delay])
}

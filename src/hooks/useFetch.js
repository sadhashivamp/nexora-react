import { useCallback, useEffect, useReducer, useRef, useState } from 'react'

const initialState = { data: null, error: null, isLoading: true, isFetching: true }

// useReducer: the four fields always change together, so one reducer keeps them consistent.
function reducer(state, action) {
  switch (action.type) {
    case 'start':
      // Keep the old data on screen while refetching (no flash back to a skeleton).
      return { ...state, error: null, isLoading: state.data === null, isFetching: true }
    case 'success':
      return { data: action.data, error: null, isLoading: false, isFetching: false }
    case 'error':
      return { ...state, error: action.error, isLoading: false, isFetching: false }
    default:
      return state
  }
}

/**
 * Runs `fetcher({ signal })` whenever `deps` change.
 * - Aborts the previous request on every change and on unmount, so a slow old response
 *   can never overwrite a newer one (the classic search race condition).
 * - `refetch()` re-runs the same request, e.g. for a Retry button.
 */
export function useFetch(fetcher, deps) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [reloadCount, setReloadCount] = useState(0)

  // Latest-ref pattern: the effect always calls the newest fetcher without listing it as a dependency.
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    const controller = new AbortController()
    dispatch({ type: 'start' })

    fetcherRef
      .current({ signal: controller.signal })
      .then((data) => {
        // Check BOTH paths: a fetcher that ignores the signal can still resolve after we moved
        // on, and its stale data must not overwrite the newer result.
        if (controller.signal.aborted) return
        dispatch({ type: 'success', data })
      })
      .catch((error) => {
        if (controller.signal.aborted) return // replaced by a newer request: ignore
        dispatch({ type: 'error', error })
      })

    return () => controller.abort()
    // `deps` comes from the caller, like useEffect's own dependency array.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [...deps, reloadCount])

  const refetch = useCallback(() => setReloadCount((count) => count + 1), [])

  return { ...state, refetch }
}

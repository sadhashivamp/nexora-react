import { useCallback, useEffect, useReducer, useRef } from 'react'
import { ordersApi } from './ordersApi'

const PAGE_SIZE = 12

const initialState = { orders: [], total: null, status: 'idle', error: null }

// useReducer: loading pages and optimistic status changes are several related transitions.
// Putting them in one pure function makes each transition explicit and easy to test.
function reducer(state, action) {
  switch (action.type) {
    case 'loadStart':
      return { ...state, status: 'loading', error: null }
    case 'loadSuccess': {
      // De-duplicate by id: protects against the same page arriving twice.
      const seen = new Set(state.orders.map((order) => order.id))
      const fresh = action.orders.filter((order) => !seen.has(order.id))
      return { ...state, orders: [...state.orders, ...fresh], total: action.total, status: 'idle' }
    }
    case 'loadError':
      return { ...state, status: 'error', error: action.error }
    case 'statusChanged':
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.id ? { ...order, status: action.status } : order,
        ),
      }
    default:
      return state
  }
}

export function useInfiniteOrders() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // A ref, not state: checking "is a request in flight?" must be synchronous, otherwise two
  // quick IntersectionObserver callbacks could both start loading the same page.
  const inFlightRef = useRef(false)
  const controllerRef = useRef(null)
  const ordersRef = useRef(state.orders)
  useEffect(() => {
    ordersRef.current = state.orders
  })

  const hasMore = state.total === null || state.orders.length < state.total

  const loadMore = useCallback(async () => {
    if (inFlightRef.current) return
    inFlightRef.current = true
    controllerRef.current = new AbortController()
    dispatch({ type: 'loadStart' })
    try {
      const { orders, total } = await ordersApi.getPage(
        { skip: ordersRef.current.length, limit: PAGE_SIZE },
        { signal: controllerRef.current.signal },
      )
      dispatch({ type: 'loadSuccess', orders, total })
    } catch (error) {
      if (error.code !== 'CANCELED') dispatch({ type: 'loadError', error })
    } finally {
      inFlightRef.current = false
    }
  }, [])

  // First page on mount; abort whatever is in flight on unmount.
  useEffect(() => {
    loadMore()
    return () => controllerRef.current?.abort()
  }, [loadMore])

  // Optimistic update: change the UI now, roll back if the server fails.
  const updateStatus = useCallback(async (id, status) => {
    const previous = ordersRef.current.find((order) => order.id === id)?.status
    if (!previous || previous === status) return
    dispatch({ type: 'statusChanged', id, status })
    try {
      await ordersApi.updateStatus(id, status)
    } catch (error) {
      dispatch({ type: 'statusChanged', id, status: previous }) // rollback
      throw error
    }
  }, [])

  return { ...state, hasMore, loadMore, updateStatus }
}

// Exported for unit tests.
export { reducer as ordersReducer }

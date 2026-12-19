import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

export const PAGE_SIZES = [10, 20, 50]
export const SORTABLE_FIELDS = ['firstName', 'age']
const DEFAULT_PAGE_SIZE = 10

// The URL is the single source of truth for search, sort and pagination:
// shareable links, refresh-safe, and the browser Back button just works.
export function useCustomerListParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Never trust the URL: someone can type ?page=abc&size=9999. Parse and fall back to defaults.
  const params = useMemo(() => {
    const page = Number.parseInt(searchParams.get('page') ?? '1', 10)
    const size = Number.parseInt(searchParams.get('size') ?? '', 10)
    const sort = searchParams.get('sort')
    const order = searchParams.get('order') === 'desc' ? 'desc' : 'asc'

    return {
      q: (searchParams.get('q') ?? '').trim(),
      page: Number.isInteger(page) && page > 0 ? page : 1,
      pageSize: PAGE_SIZES.includes(size) ? size : DEFAULT_PAGE_SIZE,
      sortBy: SORTABLE_FIELDS.includes(sort) ? sort : null,
      order,
    }
  }, [searchParams])

  // Merge changes into the URL. Empty values and defaults are removed to keep URLs clean.
  const updateParams = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          const keys = { q: 'q', page: 'page', pageSize: 'size', sortBy: 'sort', order: 'order' }
          Object.entries(changes).forEach(([key, value]) => {
            const urlKey = keys[key]
            const isDefault =
              value === null ||
              value === '' ||
              (key === 'page' && value === 1) ||
              (key === 'pageSize' && value === DEFAULT_PAGE_SIZE)
            if (isDefault) next.delete(urlKey)
            else next.set(urlKey, String(value))
          })
          if (!next.get('sort')) next.delete('order')
          return next
        },
        { replace },
      )
    },
    [setSearchParams],
  )

  return { params, updateParams }
}

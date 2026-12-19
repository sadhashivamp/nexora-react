import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * URL-backed list state (search, filters, sort, pagination) shared by every list page.
 * The URL is the single source of truth: shareable links, refresh-safe, Back button works.
 *
 * @param {object} config
 * @param {number[]} config.pageSizes      allowed page sizes, first one is the default
 * @param {string[]} config.sortableFields allowed values for ?sort=
 * @param {string[]} [config.filters]      extra string filters read from the URL, e.g. ['category']
 */
export function useListParams({ pageSizes, sortableFields, filters = [] }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const defaultPageSize = pageSizes[0]

  // Never trust the URL: someone can type ?page=abc&size=9999. Parse and fall back to defaults.
  const params = useMemo(() => {
    const page = Number.parseInt(searchParams.get('page') ?? '1', 10)
    const size = Number.parseInt(searchParams.get('size') ?? '', 10)
    const sort = searchParams.get('sort')

    return {
      q: (searchParams.get('q') ?? '').trim(),
      page: Number.isInteger(page) && page > 0 ? page : 1,
      pageSize: pageSizes.includes(size) ? size : defaultPageSize,
      sortBy: sortableFields.includes(sort) ? sort : null,
      order: searchParams.get('order') === 'desc' ? 'desc' : 'asc',
      ...Object.fromEntries(filters.map((name) => [name, searchParams.get(name) ?? ''])),
    }
    // The config arrays are module constants in practice; their contents never change at runtime.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [searchParams])

  // Merge changes into the URL. Empty values and defaults are removed to keep URLs clean.
  const updateParams = useCallback(
    (changes, { replace = false } = {}) => {
      const urlKey = { pageSize: 'size', sortBy: 'sort' }
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          Object.entries(changes).forEach(([key, value]) => {
            const name = urlKey[key] ?? key
            const isDefault =
              value === null ||
              value === undefined ||
              value === '' ||
              (key === 'page' && value === 1) ||
              (key === 'pageSize' && value === defaultPageSize)
            if (isDefault) next.delete(name)
            else next.set(name, String(value))
          })
          if (!next.get('sort')) next.delete('order')
          return next
        },
        { replace },
      )
    },
    [setSearchParams, defaultPageSize],
  )

  return { params, updateParams }
}

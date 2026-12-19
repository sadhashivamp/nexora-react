import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, Search, UsersRound } from 'lucide-react'
import Spinner from '@/components/ui/Spinner'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useDebounce } from '@/hooks/useDebounce'
import { useFetch } from '@/hooks/useFetch'
import { apiClient } from '@/services/apiClient'
import { cn } from '@/utils/cn'

// Customers and products are searched in PARALLEL; the slower one decides the total time.
async function searchEverything(query, { signal }) {
  if (query.length < 2) return []
  const [customers, products] = await Promise.all([
    apiClient.get('/users/search', {
      params: { q: query, limit: 4, select: 'firstName,lastName,email' },
      signal,
    }),
    apiClient.get('/products/search', {
      params: { q: query, limit: 4, select: 'title,category' },
      signal,
    }),
  ])
  return [
    ...(customers.data?.users ?? []).map((user) => ({
      id: `customer-${user.id}`,
      group: 'Customers',
      label: `${user.firstName} ${user.lastName}`,
      hint: user.email,
      to: `/customers/${user.id}`,
    })),
    ...(products.data?.products ?? []).map((product) => ({
      id: `product-${product.id}`,
      group: 'Products',
      label: product.title,
      hint: product.category,
      to: `/products/${product.id}`,
    })),
  ]
}

/**
 * Autocomplete following the WAI-ARIA combobox pattern.
 * Focus stays in the input; ArrowUp/ArrowDown move a "virtual" highlight that screen readers
 * follow through aria-activedescendant. Enter opens it, Escape closes the list.
 */
export default function GlobalSearch() {
  const navigate = useNavigate()
  const listboxId = useId()
  const containerRef = useRef(null)
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const debouncedQuery = useDebounce(query.trim(), 300)

  // useFetch aborts the previous search whenever the query changes: no out-of-order results.
  const { data: results = [], isFetching } = useFetch(
    ({ signal }) => searchEverything(debouncedQuery, { signal }),
    [debouncedQuery],
  )

  useClickOutside(containerRef, () => setIsOpen(false), isOpen)

  const showList = isOpen && debouncedQuery.length >= 2

  function choose(result) {
    navigate(result.to)
    setQuery('')
    setIsOpen(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : -1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) =>
        results.length ? (index - 1 + results.length) % results.length : -1,
      )
    } else if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault()
      choose(results[activeIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
    }
  }

  const optionId = (index) => `${listboxId}-option-${index}`

  return (
    <div ref={containerRef} className="relative hidden max-w-sm flex-1 md:block">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-label="Search customers and products"
        placeholder="Search customers, products…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setIsOpen(true)
          setActiveIndex(-1)
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        className="h-9 w-full rounded-lg border border-border bg-background pr-9 pl-9 text-sm placeholder:text-muted focus:border-brand-500 focus:outline-2 focus:outline-brand-500/30"
      />
      {isFetching && debouncedQuery.length >= 2 && (
        <Spinner
          size="sm"
          label="Searching"
          className="absolute top-1/2 right-3 -translate-y-1/2 text-muted"
        />
      )}

      {showList && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Search results"
          className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          {results.length === 0 && !isFetching && (
            <li className="px-3 py-6 text-center text-sm text-muted" role="presentation">
              No results for “{debouncedQuery}”
            </li>
          )}
          {results.map((result, index) => {
            const isFirstInGroup = index === 0 || results[index - 1].group !== result.group
            const Icon = result.group === 'Customers' ? UsersRound : Package
            return (
              <li key={result.id} role="presentation">
                {isFirstInGroup && (
                  <p
                    className="px-3 pt-2 pb-1 text-xs font-medium tracking-wide text-muted uppercase"
                    role="presentation"
                  >
                    {result.group}
                  </p>
                )}
                <div
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === activeIndex}
                  // mousedown (not click) fires before the input loses focus
                  onMouseDown={(event) => {
                    event.preventDefault()
                    choose(result)
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm',
                    index === activeIndex && 'bg-background',
                  )}
                >
                  <Icon className="size-4 shrink-0 text-muted" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate">{result.label}</span>
                    <span className="block truncate text-xs text-muted capitalize">
                      {result.hint}
                    </span>
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

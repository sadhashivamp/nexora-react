import { useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/utils/cn'

/**
 * Text updates instantly on screen, but `onSearch` fires only after typing pauses.
 * `value` is the committed search (e.g. from the URL); it can also change from outside,
 * for example when the user presses the browser Back button.
 */
export default function SearchInput({ value, onSearch, delay = 400, className, ...rest }) {
  const [text, setText] = useState(value)
  const debouncedText = useDebounce(text, delay)

  // Sync when `value` changes from outside. Adjusting state during render (instead of in an
  // effect) is React's recommended pattern: no extra render with stale text.
  const [previousValue, setPreviousValue] = useState(value)
  if (value !== previousValue) {
    setPreviousValue(value)
    setText(value)
  }

  // Latest-ref: call the newest onSearch/value without re-running the effect when they change.
  const latest = useRef({ onSearch, value })
  useEffect(() => {
    latest.current = { onSearch, value }
  })

  useEffect(() => {
    const trimmed = debouncedText.trim()
    if (trimmed !== latest.current.value) latest.current.onSearch(trimmed)
  }, [debouncedText])

  return (
    <div className={cn('relative', className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-10 w-full rounded-lg border border-border bg-surface pr-9 pl-9 text-sm placeholder:text-muted focus:border-brand-500 focus:outline-2 focus:outline-brand-500/30 [&::-webkit-search-cancel-button]:hidden"
        {...rest}
      />
      {text && (
        <button
          type="button"
          onClick={() => {
            setText('')
            onSearch('') // clearing should feel instant, no debounce
          }}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

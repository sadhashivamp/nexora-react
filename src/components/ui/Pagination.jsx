import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ELLIPSIS, getPageRange } from '@/utils/pagination'
import { cn } from '@/utils/cn'

export default function Pagination({ page, pageCount, onPageChange, className }) {
  if (pageCount <= 1) return null

  const pages = getPageRange(page, pageCount)
  const buttonClass =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-40'

  return (
    <nav aria-label="Pagination" className={cn('flex items-center gap-1', className)}>
      <button
        type="button"
        className={cn(buttonClass, 'hover:bg-background')}
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>

      {pages.map((item, index) =>
        item === ELLIPSIS ? (
          // Two ellipses can appear, so the index is part of the key.
          <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted" aria-hidden="true">
            {ELLIPSIS}
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              buttonClass,
              item === page ? 'bg-brand-600 text-white' : 'text-foreground hover:bg-background',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        className={cn(buttonClass, 'hover:bg-background')}
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pageCount}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  )
}

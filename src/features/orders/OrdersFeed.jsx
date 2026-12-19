import { PackageCheck } from 'lucide-react'
import ErrorState from '@/components/common/ErrorState'
import Badge from '@/components/ui/Badge'
import Skeleton from '@/components/ui/Skeleton'
import Spinner from '@/components/ui/Spinner'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { formatCurrency, formatDate } from '@/utils/format'
import { STATUS_BADGE, STATUS_LABELS } from './orderModel'

export default function OrdersFeed({ orders, total, status, error, hasMore, loadMore, onOpen }) {
  // When the sentinel below the list becomes visible, load the next page.
  // `enabled` stops observing while loading, after an error, or when everything is loaded.
  const sentinelRef = useIntersectionObserver(loadMore, { enabled: hasMore && status === 'idle' })

  if (status === 'error' && orders.length === 0) {
    return <ErrorState title="Couldn't load orders" error={error} onRetry={loadMore} />
  }

  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
          <li key={order.id}>
            <button
              type="button"
              onClick={() => onOpen(order.id)}
              className="w-full rounded-xl border border-border bg-surface p-4 text-left shadow-sm transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">Order #{order.id}</span>
                <Badge variant={STATUS_BADGE[order.status]}>{STATUS_LABELS[order.status]}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted">
                {formatDate(order.placedAt)} · {order.totalProducts} products ·{' '}
                {order.totalQuantity} items
              </p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex -space-x-2">
                  {order.products.slice(0, 4).map((product) => (
                    <img
                      key={product.id}
                      src={product.thumbnail}
                      alt=""
                      loading="lazy"
                      className="size-8 rounded-full border-2 border-surface bg-background object-cover"
                    />
                  ))}
                </div>
                <span className="font-semibold tabular-nums">
                  {formatCurrency(order.discountedTotal)}
                </span>
              </div>
            </button>
          </li>
        ))}

        {status === 'loading' &&
          Array.from({ length: orders.length === 0 ? 6 : 3 }, (_, index) => (
            <li key={`skeleton-${index}`}>
              <Skeleton className="h-32 rounded-xl" />
            </li>
          ))}
      </ul>

      {/* The sentinel: an empty element watched by IntersectionObserver */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />

      <div className="mt-6 flex justify-center text-sm text-muted" aria-live="polite">
        {status === 'loading' && orders.length > 0 && (
          <Spinner size="sm" label="Loading more orders" />
        )}
        {status === 'error' && orders.length > 0 && (
          <button type="button" onClick={loadMore} className="font-medium text-brand-600">
            Couldn&apos;t load more. Try again
          </button>
        )}
        {!hasMore && orders.length > 0 && (
          <span className="flex items-center gap-2">
            <PackageCheck className="size-4" aria-hidden="true" /> All {total} orders loaded
          </span>
        )}
      </div>
    </div>
  )
}

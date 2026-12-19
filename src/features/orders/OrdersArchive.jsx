import { useDeferredValue, useMemo, useState } from 'react'
import Badge from '@/components/ui/Badge'
import { useVirtualList } from '@/hooks/useVirtualList'
import { formatCurrency, formatDate, formatNumber } from '@/utils/format'
import { generateArchive, STATUS_BADGE, STATUS_LABELS } from './orderModel'

const ROW_HEIGHT = 48
const VIEWPORT_HEIGHT = 480
const ARCHIVE_SIZE = 10_000

export default function OrdersArchive() {
  // Generated once per mount: useMemo with [] keeps the same 10,000 objects across renders.
  const allOrders = useMemo(() => generateArchive(ARCHIVE_SIZE), [])
  const [query, setQuery] = useState('')
  // useDeferredValue: typing stays instant; filtering 10,000 rows uses the "late" value.
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery

  const rows = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase()
    if (!needle) return allOrders
    return allOrders.filter(
      (order) => order.customer.toLowerCase().includes(needle) || String(order.id).includes(needle),
    )
  }, [allOrders, deferredQuery])

  const { start, end, totalHeight, offsetY, onScroll } = useVirtualList({
    count: rows.length,
    rowHeight: ROW_HEIGHT,
    viewportHeight: VIEWPORT_HEIGHT,
  })

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter 10,000 orders by customer or id…"
          aria-label="Filter archived orders"
          className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm sm:w-80"
        />
        <p className="text-sm text-muted">
          {formatNumber(rows.length)} rows · rendering only{' '}
          <strong className="text-foreground">{end - start}</strong> in the DOM
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="grid grid-cols-[7rem_1fr_8rem_6rem_7rem] gap-4 border-b border-border px-4 py-3 text-xs font-medium tracking-wide text-muted uppercase">
          <span>Order</span>
          <span>Customer</span>
          <span>Status</span>
          <span className="text-right">Items</span>
          <span className="text-right">Total</span>
        </div>

        {/* The scroll container has a fixed height; the inner spacer is as tall as ALL rows. */}
        <div
          onScroll={onScroll}
          style={{ height: VIEWPORT_HEIGHT }}
          className={`overflow-y-auto transition-opacity ${isStale ? 'opacity-60' : ''}`}
          role="table"
          aria-label="Archived orders"
          aria-rowcount={rows.length}
          tabIndex={0}
        >
          <div style={{ height: totalHeight, position: 'relative' }} role="rowgroup">
            <div style={{ transform: `translateY(${offsetY}px)` }}>
              {rows.slice(start, end).map((order, index) => (
                <div
                  key={order.id}
                  role="row"
                  aria-rowindex={start + index + 1}
                  style={{ height: ROW_HEIGHT }}
                  className="grid grid-cols-[7rem_1fr_8rem_6rem_7rem] items-center gap-4 border-b border-border px-4 text-sm"
                >
                  <span role="cell" className="tabular-nums">
                    #{order.id}
                  </span>
                  <span role="cell" className="truncate">
                    {order.customer}
                    <span className="ml-2 text-xs text-muted">{formatDate(order.placedAt)}</span>
                  </span>
                  <span role="cell">
                    <Badge variant={STATUS_BADGE[order.status]}>
                      {STATUS_LABELS[order.status]}
                    </Badge>
                  </span>
                  <span role="cell" className="text-right tabular-nums">
                    {order.items}
                  </span>
                  <span role="cell" className="text-right tabular-nums">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">Generated demo data, the same on every visit.</p>
    </div>
  )
}

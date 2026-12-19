import { useState } from 'react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/toast/useToast'
import { usePermission } from '@/features/auth/usePermission'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'
import { ORDER_STATUSES, STATUS_LABELS } from './orderModel'

/**
 * Kanban board with native HTML5 drag and drop.
 * Keyboard and screen-reader users change status from the order dialog instead,
 * because native drag and drop is mouse-only.
 */
export default function OrdersBoard({ orders, hasMore, status, loadMore, onOpen, onStatusChange }) {
  const toast = useToast()
  const canUpdate = usePermission('orders:update')
  const [dragOverColumn, setDragOverColumn] = useState(null)

  // Group once per render with reduce: { pending: [...], shipped: [...], ... }
  const columns = orders.reduce(
    (groups, order) => {
      groups[order.status].push(order)
      return groups
    },
    Object.fromEntries(ORDER_STATUSES.map((key) => [key, []])),
  )

  async function handleDrop(event, columnStatus) {
    event.preventDefault()
    setDragOverColumn(null)
    const id = Number(event.dataTransfer.getData('text/plain'))
    if (!id) return
    try {
      await onStatusChange(id, columnStatus)
    } catch (error) {
      toast.error(`Couldn't move order #${id}: ${error.message}`)
    }
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted">
        {canUpdate
          ? 'Drag a card to another column to change its status. Open a card to change it with the keyboard.'
          : 'Read-only: your role can’t change order status.'}
      </p>
      <div className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-5">
        {ORDER_STATUSES.map((columnStatus) => (
          <section
            key={columnStatus}
            aria-label={`${STATUS_LABELS[columnStatus]} orders`}
            // dragover must call preventDefault, otherwise the browser refuses the drop
            onDragOver={(event) => {
              if (!canUpdate) return
              event.preventDefault()
              setDragOverColumn(columnStatus)
            }}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(event) => canUpdate && handleDrop(event, columnStatus)}
            className={cn(
              'min-w-52 rounded-xl border border-border bg-background/60 p-3 transition-colors',
              dragOverColumn === columnStatus &&
                'border-brand-500 bg-brand-50 dark:bg-brand-700/20',
            )}
          >
            <h3 className="mb-3 flex items-center justify-between text-sm font-semibold">
              {STATUS_LABELS[columnStatus]}
              <span className="rounded-full bg-surface px-2 text-xs text-muted">
                {columns[columnStatus].length}
              </span>
            </h3>
            <ul className="flex flex-col gap-2">
              {columns[columnStatus].map((order) => (
                <li
                  key={order.id}
                  draggable={canUpdate}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', String(order.id))
                    event.dataTransfer.effectAllowed = 'move'
                  }}
                  className={cn(
                    'rounded-lg border border-border bg-surface p-3 text-sm shadow-sm',
                    canUpdate && 'cursor-grab active:cursor-grabbing',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpen(order.id)}
                    className="w-full text-left focus-visible:outline-2 focus-visible:outline-brand-500"
                  >
                    <span className="block font-medium">#{order.id}</span>
                    <span className="block text-xs text-muted">{order.totalQuantity} items</span>
                    <span className="mt-1 block tabular-nums">
                      {formatCurrency(order.discountedTotal)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={loadMore} isLoading={status === 'loading'}>
            Load more orders
          </Button>
        </div>
      )}
    </div>
  )
}

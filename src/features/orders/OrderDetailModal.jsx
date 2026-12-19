import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { useToast } from '@/components/ui/toast/useToast'
import { usePermission } from '@/features/auth/usePermission'
import { formatCurrency, formatDate } from '@/utils/format'
import { ORDER_STATUSES, STATUS_BADGE, STATUS_LABELS } from './orderModel'

export default function OrderDetailModal({ order, onClose, onStatusChange }) {
  const toast = useToast()
  const canUpdate = usePermission('orders:update')

  async function handleStatusChange(event) {
    const status = event.target.value
    try {
      await onStatusChange(order.id, status)
      toast.success(`Order #${order.id} is now ${STATUS_LABELS[status]}`)
    } catch (error) {
      toast.error(`Couldn't update order #${order.id}: ${error.message}`)
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`Order #${order.id}`}
      description={`Placed ${formatDate(order.placedAt)} · customer #${order.customerId}`}
      size="lg"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        {canUpdate ? (
          <div className="w-48">
            <Select label="Status" value={order.status} onChange={handleStatusChange}>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </Select>
          </div>
        ) : (
          <Badge variant={STATUS_BADGE[order.status]}>{STATUS_LABELS[order.status]}</Badge>
        )}
        <p className="text-right">
          <span className="block text-xs text-muted">Total</span>
          <span className="text-xl font-semibold tabular-nums">
            {formatCurrency(order.discountedTotal)}
          </span>
        </p>
      </div>

      <ul className="mt-6 flex flex-col divide-y divide-border">
        {order.products.map((product) => (
          <li key={product.id} className="flex items-center gap-3 py-3">
            <img
              src={product.thumbnail}
              alt=""
              loading="lazy"
              className="size-12 rounded-lg bg-background object-contain"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.title}</p>
              <p className="text-xs text-muted">
                {product.quantity} × {formatCurrency(product.price)}
              </p>
            </div>
            <span className="text-sm tabular-nums">{formatCurrency(product.total)}</span>
          </li>
        ))}
      </ul>
    </Modal>
  )
}

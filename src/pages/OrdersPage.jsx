import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Archive, KanbanSquare, List } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import Tabs from '@/components/ui/Tabs'
import OrderDetailModal from '@/features/orders/OrderDetailModal'
import OrdersArchive from '@/features/orders/OrdersArchive'
import OrdersBoard from '@/features/orders/OrdersBoard'
import OrdersFeed from '@/features/orders/OrdersFeed'
import { useInfiniteOrders } from '@/features/orders/useInfiniteOrders'

const VIEWS = [
  { value: 'feed', label: 'Live feed', icon: List },
  { value: 'board', label: 'Status board', icon: KanbanSquare },
  { value: 'archive', label: 'Archive (10k)', icon: Archive },
]

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const view = VIEWS.some((item) => item.value === searchParams.get('view'))
    ? searchParams.get('view')
    : 'feed'

  // Lifted state: the feed and the board share the same loaded orders,
  // so a status change in one view is already there in the other.
  const ordersState = useInfiniteOrders()
  // Store only the id; the order itself is derived, so the dialog always shows fresh data.
  const [openOrderId, setOpenOrderId] = useState(null)
  const openOrder = ordersState.orders.find((order) => order.id === openOrderId)

  return (
    <>
      <title>Orders · NEXORA</title>
      <PageHeader
        title="Orders"
        description="Track orders from placement to delivery. Status and dates are demo data."
      />

      <div className="mt-6">
        <Tabs
          label="Order views"
          tabs={VIEWS}
          value={view}
          onChange={(next) =>
            setSearchParams(next === 'feed' ? {} : { view: next }, { replace: true })
          }
        >
          {view === 'feed' && <OrdersFeed {...ordersState} onOpen={setOpenOrderId} />}
          {view === 'board' && (
            <OrdersBoard
              {...ordersState}
              onOpen={setOpenOrderId}
              onStatusChange={ordersState.updateStatus}
            />
          )}
          {view === 'archive' && <OrdersArchive />}
        </Tabs>
      </div>

      {openOrder && (
        <OrderDetailModal
          order={openOrder}
          onClose={() => setOpenOrderId(null)}
          onStatusChange={ordersState.updateStatus}
        />
      )}
    </>
  )
}

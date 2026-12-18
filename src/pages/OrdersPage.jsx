import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function OrdersPage() {
  return (
    <PagePlaceholder
      title="Orders"
      description="Track orders from placement to delivery."
      plannedIn="Phase 7 · NEX-701 to NEX-703"
      features={['Infinite scroll', 'Optimistic status updates', 'Virtualized list']}
    />
  )
}

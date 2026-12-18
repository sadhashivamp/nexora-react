import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function ProductsPage() {
  return (
    <PagePlaceholder
      title="Products"
      description="Your catalogue, stock and pricing."
      plannedIn="Phase 6 · NEX-601 to NEX-605"
      features={[
        'RTK Query',
        'Reusable DataTable',
        'Multi-step form',
        'Image upload',
        'Bulk actions',
      ]}
    />
  )
}

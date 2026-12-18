import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function CustomersPage() {
  return (
    <PagePlaceholder
      title="Customers"
      description="Find, sort and manage your customers."
      plannedIn="Phase 5 · NEX-501 to NEX-506"
      features={['Debounced search', 'Sorting', 'Pagination', 'Detail page', 'Race-condition safe']}
    />
  )
}

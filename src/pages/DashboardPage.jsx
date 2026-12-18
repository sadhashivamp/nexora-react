import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function DashboardPage() {
  return (
    <PagePlaceholder
      title="Dashboard"
      description="Key numbers for your business at a glance."
      plannedIn="Phase 9 · NEX-901 to NEX-903"
      features={['KPI cards', 'Promise.allSettled', 'Charts', 'Weather widget']}
    />
  )
}

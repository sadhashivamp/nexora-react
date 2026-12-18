import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function UsersPage() {
  return (
    <PagePlaceholder
      title="Users"
      description="Manage team members and their roles."
      plannedIn="Phase 8 · NEX-801 to NEX-802 (admin only)"
      features={['Role editing', 'Dynamic invite form', 'useFieldArray']}
    />
  )
}

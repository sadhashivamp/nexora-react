import PagePlaceholder from '@/components/common/PagePlaceholder'

export default function SettingsPage() {
  return (
    <PagePlaceholder
      title="Settings"
      description="Your profile and workspace preferences."
      plannedIn="Phase 10 · NEX-1002"
      features={['Profile', 'Tabs', 'Saved preferences', 'Theme context']}
    />
  )
}

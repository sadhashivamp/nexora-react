import { useSearchParams } from 'react-router-dom'
import { Bell, CircleHelp, Palette, Shield, User } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import Tabs from '@/components/ui/Tabs'
import AppearanceSettings from '@/features/settings/AppearanceSettings'
import HelpFaq from '@/features/settings/HelpFaq'
import NotificationSettings from '@/features/settings/NotificationSettings'
import ProfileForm from '@/features/settings/ProfileForm'
import SecuritySettings from '@/features/settings/SecuritySettings'

const TABS = [
  { value: 'profile', label: 'Profile', icon: User },
  { value: 'appearance', label: 'Appearance', icon: Palette },
  { value: 'notifications', label: 'Notifications', icon: Bell },
  { value: 'security', label: 'Security', icon: Shield },
  { value: 'help', label: 'Help', icon: CircleHelp },
]

const PANELS = {
  profile: ProfileForm,
  appearance: AppearanceSettings,
  notifications: NotificationSettings,
  security: SecuritySettings,
  help: HelpFaq,
}

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const tab = PANELS[requested] ? requested : 'profile'
  const Panel = PANELS[tab]

  return (
    <div className="max-w-3xl">
      <title>Settings · NEXORA</title>
      <PageHeader title="Settings" description="Your profile and workspace preferences." />
      <div className="mt-6">
        {/* The active tab lives in the URL, so /settings?tab=security can be linked to directly */}
        <Tabs
          label="Settings sections"
          tabs={TABS}
          value={tab}
          onChange={(next) => setSearchParams({ tab: next }, { replace: true })}
        >
          <Panel />
        </Tabs>
      </div>
    </div>
  )
}

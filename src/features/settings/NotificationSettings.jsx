import Card from '@/components/ui/Card'
import Checkbox from '@/components/ui/Checkbox'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const DEFAULTS = { inApp: true, orderUpdates: true, weeklyReport: false }

const OPTIONS = [
  {
    key: 'inApp',
    label: 'In-app notifications',
    hint: 'The bell in the header checks for new activity every 30 seconds.',
  },
  {
    key: 'orderUpdates',
    label: 'Order status emails',
    hint: 'When an order is shipped or delivered.',
  },
  {
    key: 'weeklyReport',
    label: 'Weekly summary email',
    hint: 'Revenue and top products every Monday.',
  },
]

export default function NotificationSettings() {
  // Saved per browser and shared live with NotificationBell (same key), even across tabs.
  const [preferences, setPreferences] = useLocalStorage('nexora-notification-prefs', DEFAULTS)
  const current = { ...DEFAULTS, ...preferences }

  return (
    <Card>
      <Card.Header>
        <Card.Title as="h2">Notifications</Card.Title>
        <Card.Description>Saved automatically in this browser.</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-4">
        {OPTIONS.map((option) => (
          <label key={option.key} className="flex cursor-pointer items-start gap-3">
            <Checkbox
              checked={current[option.key]}
              onChange={(event) =>
                setPreferences({ ...current, [option.key]: event.target.checked })
              }
              className="mt-0.5"
            />
            <span>
              <span className="block text-sm font-medium">{option.label}</span>
              <span className="block text-xs text-muted">{option.hint}</span>
            </span>
          </label>
        ))}
      </Card.Content>
    </Card>
  )
}

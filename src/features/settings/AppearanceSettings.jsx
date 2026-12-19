import { Monitor, Moon, Sun } from 'lucide-react'
import Card from '@/components/ui/Card'
import { useTheme } from '@/features/theme/useTheme'
import { cn } from '@/utils/cn'

const OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function AppearanceSettings() {
  const { preference, resolved, setPreference } = useTheme()

  return (
    <Card>
      <Card.Header>
        <Card.Title as="h2">Appearance</Card.Title>
        <Card.Description>
          “System” follows your device and switches automatically.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <fieldset>
          <legend className="sr-only">Theme</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {OPTIONS.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border p-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-500',
                  preference === value
                    ? 'border-brand-600 bg-brand-50 dark:bg-brand-700/20'
                    : 'border-border',
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={preference === value}
                  onChange={() => setPreference(value)}
                  className="sr-only"
                />
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-3 text-xs text-muted">Currently showing: {resolved}</p>
      </Card.Content>
    </Card>
  )
}

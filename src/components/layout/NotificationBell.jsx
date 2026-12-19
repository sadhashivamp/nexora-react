import { useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useGetNotificationsQuery } from '@/features/notifications/notificationsApi'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/utils/cn'

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  useClickOutside(containerRef, () => setIsOpen(false), isOpen)

  // Preference from Settings → Notifications; polling can be switched off there.
  const [preferences] = useLocalStorage('nexora-notification-prefs', { inApp: true })

  // RTK Query polling: refetch every 30 s while this component is mounted.
  // It stops automatically on unmount, and skipPollingIfUnfocused pauses it in background tabs.
  const { data: notifications = [] } = useGetNotificationsQuery(undefined, {
    pollingInterval: preferences.inApp ? 30_000 : 0,
    skipPollingIfUnfocused: true,
  })

  // Read state is per browser: an array of ids in localStorage (JSON can't store a Set).
  const [readIds, setReadIds] = useLocalStorage('nexora-read-notifications', [])
  const readSet = new Set(readIds)
  const unreadCount = notifications.filter((item) => !readSet.has(item.id)).length

  function markAllRead() {
    // Keep only the most recent ids so the stored list can't grow forever.
    setReadIds((current) =>
      [...new Set([...current, ...notifications.map((item) => item.id)])].slice(-200),
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        className="relative inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] leading-4 font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-30 mt-2 w-80 rounded-lg border border-border bg-surface shadow-lg">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 disabled:text-muted"
            >
              <CheckCheck className="size-3.5" aria-hidden="true" /> Mark all read
            </button>
          </div>
          <ul className="max-h-96 overflow-y-auto">
            {notifications.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-muted">
                You&apos;re all caught up.
              </li>
            )}
            {notifications.map((item) => {
              const isUnread = !readSet.has(item.id)
              return (
                <li
                  key={item.id}
                  className={cn(
                    'border-b border-border px-4 py-3 last:border-0',
                    isUnread && 'bg-brand-50/60 dark:bg-brand-700/15',
                  )}
                >
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {isUnread && (
                      <span
                        className="size-2 shrink-0 rounded-full bg-brand-600"
                        aria-label="Unread"
                      />
                    )}
                    {item.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted">{item.body}</p>
                </li>
              )
            })}
          </ul>
          <p className="border-t border-border px-4 py-2 text-xs text-muted">
            Refreshes every 30 seconds · demo data
          </p>
        </div>
      )}
    </div>
  )
}

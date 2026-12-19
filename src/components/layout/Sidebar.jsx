import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { NAV_SECTIONS } from '@/constants/navigation'
import { selectCurrentRole } from '@/features/auth/authSlice'
import { hasPermission } from '@/features/auth/permissions'
import { cn } from '@/utils/cn'

export default function Sidebar({ isOpen, onClose }) {
  const role = useSelector(selectCurrentRole)

  // Drop items the user can't open, then drop sections left empty.
  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.permission || hasPermission(role, item.permission)),
  })).filter((section) => section.items.length > 0)

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="app-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200',
          'lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <span className="text-lg font-bold tracking-tight">
            NEX<span className="text-brand-600 dark:text-brand-500">ORA</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-md p-1 text-muted hover:text-foreground lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4">
          {sections.map((section) => (
            <div key={section.title} className="mt-4 first:mt-2">
              <p className="px-3 pb-1 text-xs font-medium tracking-wide text-muted uppercase">
                {section.title}
              </p>
              <ul className="flex flex-col gap-0.5">
                {section.items.map(({ label, to, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={onClose}
                      // NavLink passes isActive, and adds aria-current="page" to the active link.
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-700/30 dark:text-brand-100'
                            : 'text-muted hover:bg-background hover:text-foreground',
                        )
                      }
                    >
                      <Icon className="size-4.5" aria-hidden="true" />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className="border-t border-border px-5 py-3 text-xs text-muted">
          NEXORA v0.1 · demo data
        </p>
      </aside>
    </>
  )
}

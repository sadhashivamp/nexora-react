import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useToast } from '@/components/ui/toast/useToast'

// Placeholder user until real login arrives in Phase 4.
const DEMO_USER = { name: 'Sadha Shivam', role: 'Admin', initials: 'SS' }

const itemClass =
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-background focus-visible:bg-background focus-visible:outline-none'

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const toast = useToast()

  useClickOutside(containerRef, () => setIsOpen(false), isOpen)

  function close({ restoreFocus = false } = {}) {
    setIsOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && isOpen) close({ restoreFocus: true })
  }

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="user-menu"
        className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-background focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">
          {DEMO_USER.initials}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block text-sm leading-tight font-medium">{DEMO_USER.name}</span>
          <span className="block text-xs leading-tight text-muted">{DEMO_USER.role}</span>
        </span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id="user-menu"
          role="menu"
          className="absolute right-0 z-30 mt-2 w-48 rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          <Link to="/settings" role="menuitem" className={itemClass} onClick={() => close()}>
            <User className="size-4" aria-hidden="true" /> Profile
          </Link>
          <Link to="/settings" role="menuitem" className={itemClass} onClick={() => close()}>
            <Settings className="size-4" aria-hidden="true" /> Settings
          </Link>
          <div className="my-1 border-t border-border" />
          <button
            type="button"
            role="menuitem"
            className={itemClass}
            onClick={() => {
              close({ restoreFocus: true })
              toast.info('Sign out arrives with authentication in Phase 4')
            }}
          >
            <LogOut className="size-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}

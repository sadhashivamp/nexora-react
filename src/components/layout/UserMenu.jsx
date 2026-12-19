import { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useToast } from '@/components/ui/toast/useToast'
import { logout, refreshProfile, selectCurrentUser } from '@/features/auth/authSlice'
import { devRole } from '@/features/auth/devRole'
import { ROLE_LABELS, ROLES } from '@/features/auth/permissions'
import { env } from '@/config/env'

// The role switcher only exists in development with mocks on (MSW rewrites /auth/me).
const canSwitchRole = import.meta.env.DEV && env.enableMocks

const itemClass =
  'flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-foreground hover:bg-background focus-visible:bg-background focus-visible:outline-none'

export default function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const toast = useToast()
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)

  useClickOutside(containerRef, () => setIsOpen(false), isOpen)

  if (!user) return null

  const fullName = `${user.firstName} ${user.lastName}`
  const initials = `${user.firstName[0] ?? ''}${user.lastName[0] ?? ''}`.toUpperCase()

  function close({ restoreFocus = false } = {}) {
    setIsOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && isOpen) close({ restoreFocus: true })
  }

  async function handleSwitchRole(role) {
    devRole.set(role)
    close()
    await dispatch(refreshProfile())
    toast.info(`Now viewing NEXORA as ${ROLE_LABELS[role]}`)
  }

  function handleSignOut() {
    close()
    dispatch(logout()) // ProtectedRoute then redirects to /login
    toast.info('You have signed out')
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
        {user.image ? (
          <img src={user.image} alt="" className="size-8 rounded-full bg-background object-cover" />
        ) : (
          <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">
            {initials}
          </span>
        )}
        <span className="hidden text-left sm:block">
          <span className="block text-sm leading-tight font-medium">{fullName}</span>
          <span className="block text-xs leading-tight text-muted">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id="user-menu"
          role="menu"
          className="absolute right-0 z-30 mt-2 w-52 rounded-lg border border-border bg-surface p-1 shadow-lg"
        >
          <p className="truncate px-3 py-2 text-xs text-muted">{user.email}</p>
          <Link
            to="/settings?tab=profile"
            role="menuitem"
            className={itemClass}
            onClick={() => close()}
          >
            <User className="size-4" aria-hidden="true" /> Profile
          </Link>
          <Link to="/settings" role="menuitem" className={itemClass} onClick={() => close()}>
            <Settings className="size-4" aria-hidden="true" /> Settings
          </Link>
          {canSwitchRole && (
            <>
              <div className="my-1 border-t border-border" />
              <p className="px-3 pt-1 pb-1 text-xs text-muted">View as (dev only)</p>
              {Object.values(ROLES).map((role) => (
                <button
                  key={role}
                  type="button"
                  role="menuitemradio"
                  aria-checked={user.role === role}
                  className={itemClass}
                  onClick={() => handleSwitchRole(role)}
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${user.role === role ? 'bg-brand-600' : 'bg-border'}`}
                  />
                  {ROLE_LABELS[role]}
                </button>
              ))}
            </>
          )}
          <div className="my-1 border-t border-border" />
          <button type="button" role="menuitem" className={itemClass} onClick={handleSignOut}>
            <LogOut className="size-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}

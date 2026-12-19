import { Menu } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import GlobalSearch from './GlobalSearch'
import NotificationBell from './NotificationBell'
import UserMenu from './UserMenu'

export default function Header({ onOpenSidebar, isSidebarOpen }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
        aria-controls="app-sidebar"
        aria-expanded={isSidebarOpen}
        className="rounded-md p-2 text-muted hover:bg-background hover:text-foreground lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

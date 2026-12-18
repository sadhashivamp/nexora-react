import { Menu, Search } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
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

      {/* Global search becomes a real autocomplete in Phase 5 */}
      <div className="relative hidden max-w-sm flex-1 md:block">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <input
          type="search"
          disabled
          aria-label="Search"
          placeholder="Search customers, orders… (coming soon)"
          className="h-9 w-full rounded-lg border border-border bg-background pr-3 pl-9 text-sm placeholder:text-muted disabled:cursor-not-allowed"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

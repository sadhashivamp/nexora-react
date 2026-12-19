import { Suspense, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Spinner from '@/components/ui/Spinner'
import Breadcrumbs from './Breadcrumbs'
import Header from './Header'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Esc closes the mobile drawer.
  useEffect(() => {
    if (!isSidebarOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsSidebarOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen])

  return (
    <div className="flex min-h-screen">
      {/* Skip link: keyboard users can jump straight past the navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:shadow"
      >
        Skip to content
      </a>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header isSidebarOpen={isSidebarOpen} onOpenSidebar={() => setIsSidebarOpen(true)} />

        <main id="main-content" className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Breadcrumbs />
          {/* Pages are lazy-loaded; the layout stays on screen while a page's code downloads */}
          <Suspense
            fallback={
              <div className="grid place-items-center py-24 text-brand-600">
                <Spinner size="lg" label="Loading page" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

import { Link, useLocation } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'

export default function NotFoundPage() {
  const { pathname } = useLocation()

  return (
    <div className="flex flex-col items-center py-24 text-center">
      <title>Page not found · NEXORA</title>
      <FileQuestion className="size-12 text-muted" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-brand-600 dark:text-brand-500">404</p>
      <h1 className="mt-1 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        Nothing lives at <code className="rounded bg-surface px-1.5 py-0.5">{pathname}</code>.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Back to dashboard
      </Link>
    </div>
  )
}

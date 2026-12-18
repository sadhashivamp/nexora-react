import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'

// Shown by React Router when a route throws while rendering or loading.
export default function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <title>Something went wrong · NEXORA</title>
      <TriangleAlert className="size-12 text-red-600" aria-hidden="true" />
      <h1 className="mt-4 text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-muted">{message}</p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium"
        >
          Reload
        </button>
        <Link
          to="/dashboard"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Go to dashboard
        </Link>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ShieldX } from 'lucide-react'
import { ROLE_LABELS } from '@/features/auth/permissions'
import { selectCurrentRole } from '@/features/auth/authSlice'

export default function ForbiddenPage() {
  const role = useSelector(selectCurrentRole)

  return (
    <div className="flex flex-col items-center py-24 text-center">
      <title>Access denied · NEXORA</title>
      <ShieldX className="size-12 text-red-600" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-red-600 dark:text-red-400">403</p>
      <h1 className="mt-1 text-2xl font-semibold">You don&apos;t have access to this page</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        You&apos;re signed in as <strong>{ROLE_LABELS[role] ?? 'User'}</strong>. Ask an
        administrator if you think you should have access.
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

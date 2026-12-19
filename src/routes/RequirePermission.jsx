import { Outlet } from 'react-router-dom'
import { usePermission } from '@/features/auth/usePermission'
import ForbiddenPage from '@/pages/ForbiddenPage'

// Route-level permission. Shows the 403 page in place, so the URL stays the same and the
// user can see exactly which page they were refused (a redirect would hide that).
export default function RequirePermission({ permission }) {
  const allowed = usePermission(permission)
  return allowed ? <Outlet /> : <ForbiddenPage />
}

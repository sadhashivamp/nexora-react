import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import FullPageSpinner from '@/components/common/FullPageSpinner'
import { selectAuthStatus } from '@/features/auth/authSlice'

// Pages like /login that a signed-in user should not see.
export default function PublicOnlyRoute() {
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (status === 'checking') return <FullPageSpinner label="Checking your session" />

  if (status === 'authenticated') {
    // After login this sends the user back to the page they originally asked for.
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : '/dashboard'
    return <Navigate to={target} replace />
  }

  return <Outlet />
}

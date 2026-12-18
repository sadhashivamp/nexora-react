import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import FullPageSpinner from '@/components/common/FullPageSpinner'
import { selectAuthStatus } from '@/features/auth/authSlice'

// Wraps every page that needs a signed-in user.
// NOTE: this only controls what the UI shows. The server must still check the token on every request.
export default function ProtectedRoute() {
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (status === 'checking') return <FullPageSpinner label="Checking your session" />

  if (status !== 'authenticated') {
    // Remember where the user was going, so login can send them back there.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

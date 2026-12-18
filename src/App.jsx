import { Suspense, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import FullPageSpinner from '@/components/common/FullPageSpinner'
import { restoreSession } from '@/features/auth/authSlice'
import { router } from '@/routes/router'

export default function App() {
  const dispatch = useDispatch()

  // On first load, check whether a saved token still belongs to a valid session.
  // The thunk's `condition` makes the second StrictMode call a no-op.
  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  return (
    // The login page is lazy and sits outside AppLayout's Suspense, so it needs its own boundary.
    <Suspense fallback={<FullPageSpinner />}>
      <RouterProvider router={router} />
    </Suspense>
  )
}

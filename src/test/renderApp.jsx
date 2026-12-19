import { render } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { Suspense } from 'react'
import authReducer from '@/features/auth/authSlice'
import ToastProvider from '@/components/ui/toast/ToastProvider'
import ThemeProvider from '@/features/theme/ThemeProvider'
import { baseApi } from '@/services/baseApi'
import { routes } from '@/routes/router'

// A fresh store per test: no state leaks between tests.
export function makeStore(preloadedState) {
  return configureStore({
    reducer: { auth: authReducer, [baseApi.reducerPath]: baseApi.reducer },
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
    preloadedState,
  })
}

export const signedInAs = (user) => ({
  auth: { user, status: 'authenticated', isRestoring: false, sessionExpired: false },
})
export const signedOut = {
  auth: { user: null, status: 'unauthenticated', isRestoring: false, sessionExpired: false },
}

/** Renders the REAL app routes at `route`, with the same providers as main.jsx. */
export function renderApp(route, { preloadedState = signedOut } = {}) {
  const store = makeStore(preloadedState)
  const router = createMemoryRouter(routes, { initialEntries: [route] })
  const utils = render(
    <Provider store={store}>
      <ThemeProvider>
        <ToastProvider>
          <Suspense fallback={<p>Loading app…</p>}>
            <RouterProvider router={router} />
          </Suspense>
        </ToastProvider>
      </ThemeProvider>
    </Provider>,
  )
  return { ...utils, store, router }
}

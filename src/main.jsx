import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import '@fontsource-variable/inter'
import './index.css'
import App from '@/App.jsx'
import ToastProvider from '@/components/ui/toast/ToastProvider'
import ThemeProvider from '@/features/theme/ThemeProvider'
import { env } from '@/config/env'
import { store } from '@/store'
import { setAuthFailureHandler } from '@/services/apiClient'
import { sessionExpired } from '@/features/auth/authSlice'

// When a token refresh fails, end the session in Redux; ProtectedRoute then shows the login page.
setAuthFailureHandler(() => store.dispatch(sessionExpired()))

async function enableMocking() {
  // import.meta.env.DEV is replaced with `false` at build time, so the bundler deletes this
  // whole branch (and the MSW chunk) from production. `env.isDev` would NOT allow that.
  if (!import.meta.env.DEV || !env.enableMocks) return
  try {
    const { worker } = await import('./mocks/browser')
    // Wait until the worker is active, so the very first requests are already intercepted.
    await worker.start({ onUnhandledFrame: 'bypass' })
  } catch (error) {
    // A dev-only tool must never stop the app from rendering. Some browsers or settings block
    // service workers; then we simply run against the real API without the mock scenarios.
    console.warn('[NEXORA] Mock Service Worker could not start; using the real API only.', error)
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      {/* Redux Provider: makes the store available to every component via useSelector/useDispatch */}
      <Provider store={store}>
        <ThemeProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </ThemeProvider>
      </Provider>
    </StrictMode>,
  )
})

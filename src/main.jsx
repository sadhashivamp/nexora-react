import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './index.css'
import App from '@/App.jsx'
import ToastProvider from '@/components/ui/toast/ToastProvider'
import { env } from '@/config/env'

async function enableMocking() {
  // import.meta.env.DEV is replaced with `false` at build time, so the bundler deletes this
  // whole branch (and the MSW chunk) from production. `env.isDev` would NOT allow that.
  if (!import.meta.env.DEV || !env.enableMocks) return
  const { worker } = await import('./mocks/browser')
  // Wait until the worker is active, so the very first requests are already intercepted.
  await worker.start({ onUnhandledFrame: 'bypass' })
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <ToastProvider>
        <App />
      </ToastProvider>
    </StrictMode>,
  )
})

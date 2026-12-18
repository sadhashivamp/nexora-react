import { delay, http, HttpResponse } from 'msw'
import { env } from '@/config/env'

const url = (path) => `${env.apiUrl}${path}`

// Development-only scenario endpoints. Real DummyJSON requests are not intercepted
// (onUnhandledFrame: 'bypass'), so the app uses the real API unless a handler matches.
export const handlers = [
  // GET /mock/status/401, /mock/status/500 ... returns that status with a server-style message
  http.get(url('/mock/status/:status'), ({ params }) => {
    const status = Number(params.status)
    return HttpResponse.json({ message: `Mocked ${status} response` }, { status })
  }),

  // Slow server: 5 seconds. Good for testing spinners and cancelling with AbortController.
  http.get(url('/mock/slow'), async () => {
    await delay(5000)
    return HttpResponse.json({ message: 'Finally done', waitedMs: 5000 })
  }),

  // 200 OK but nothing to show: the UI must render an empty state, not a blank screen.
  http.get(url('/mock/empty'), () => HttpResponse.json({ items: [], total: 0 })),

  // 200 OK but not the shape we expected (items is null): a classic production crash.
  http.get(url('/mock/unexpected-shape'), () => HttpResponse.json({ items: null })),

  // The connection itself fails, as if offline or the server is down.
  http.get(url('/mock/network-error'), () => HttpResponse.error()),
]

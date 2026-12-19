import { bypass, delay, http, HttpResponse, passthrough } from 'msw'
import { env } from '@/config/env'
import { devRole } from '@/features/auth/devRole'

const url = (path) => `${env.apiUrl}${path}`
const tokenFrom = (request) => request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? null

// Tokens the playground has marked as expired (lives only until the page reloads).
const expiredTokens = new Set()

// Development-only handlers. Everything not matched here goes to the real DummyJSON API
// (onUnhandledFrame: 'bypass').
export const handlers = [
  // Role simulation: forward /auth/me to the real API, then swap in the role picked in the
  // user menu. The app still reads its role from a server response, as in production.
  http.get(url('/auth/me'), async ({ request }) => {
    const role = devRole.get()
    if (!role) return passthrough()

    const response = await fetch(bypass(request))
    if (!response.ok) return response
    const user = await response.json()
    return HttpResponse.json({ ...user, role })
  }),

  // Token expiry simulation for the refresh demo.
  http.post(url('/mock/expire-token'), ({ request }) => {
    const token = tokenFrom(request)
    if (token) expiredTokens.add(token)
    return HttpResponse.json({ expired: Boolean(token) })
  }),
  http.get(url('/mock/protected'), ({ request }) => {
    const token = tokenFrom(request)
    if (!token || expiredTokens.has(token)) {
      return HttpResponse.json({ message: 'Invalid/expired Token!' }, { status: 401 })
    }
    return HttpResponse.json({ message: 'Protected data', tokenEndsWith: token.slice(-6) })
  }),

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

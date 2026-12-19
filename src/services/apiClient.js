import axios from 'axios'
import { env } from '@/config/env'
import { toApiError } from './apiError'
import { tokenStorage } from './tokenStorage'

// One configured instance for the whole app. Features import this, never axios directly.
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// A separate bare instance for the refresh call, so it never goes through the 401 logic below
// (otherwise a failing refresh could trigger another refresh, forever).
const refreshClient = axios.create({ baseURL: env.apiUrl, timeout: 15_000 })

// apiClient must not import the Redux store (that would create a circular import:
// store -> authSlice -> authApi -> apiClient -> store). The app registers a callback instead.
let onAuthFailure = () => {}
export function setAuthFailureHandler(handler) {
  onAuthFailure = handler
}

// Lets dev tools (the API playground) observe refreshes without coupling to this module's internals.
export const authEvents = new EventTarget()

// Request interceptor: runs before every request leaves the browser.
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Single-flight refresh: if 5 requests get 401 at once, they all await the SAME promise,
// so the server sees exactly one /auth/refresh call.
let refreshPromise = null

function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = tokenStorage.getRefreshToken()
      if (!refreshToken) throw new Error('No refresh token')

      const { data } = await refreshClient.post('/auth/refresh', {
        refreshToken,
        expiresInMins: 30,
      })
      tokenStorage.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      authEvents.dispatchEvent(new Event('token-refreshed'))
      return data.accessToken
    })()
      .catch((error) => {
        // Refresh failed: the session is really over. Runs once, however many requests were waiting.
        tokenStorage.clear()
        onAuthFailure()
        throw error
      })
      .finally(() => {
        refreshPromise = null // the next expiry starts a fresh refresh
      })
  }
  return refreshPromise
}

const NO_REFRESH_URLS = ['/auth/login', '/auth/refresh']

// Response interceptor: success passes through; failures become ApiError,
// except a 401, which first tries to refresh the token and replay the request once.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry && // never retry the same request twice
      !original.skipAuthRefresh && // callers can opt out
      !NO_REFRESH_URLS.some((url) => original.url?.startsWith(url))

    if (!shouldRefresh) {
      return Promise.reject(toApiError(error))
    }

    original._retry = true
    try {
      const accessToken = await refreshAccessToken()
      original.headers.Authorization = `Bearer ${accessToken}`
      return apiClient(original) // replay the original request with the new token
    } catch {
      // The refresh failed (already handled above): reject with the original 401.
      return Promise.reject(toApiError(error))
    }
  },
)

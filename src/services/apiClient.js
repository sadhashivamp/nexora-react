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

// Request interceptor: runs before every request leaves the browser.
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: success passes through; every failure becomes an ApiError.
// Token refresh on 401 is added here in NEX-404.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
)

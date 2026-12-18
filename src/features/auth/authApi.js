import { apiClient } from '@/services/apiClient'

// Thin wrappers around the endpoints. Components and thunks never build URLs themselves.
export const authApi = {
  login: ({ username, password }) =>
    apiClient.post('/auth/login', { username, password, expiresInMins: 30 }),

  getCurrentUser: () => apiClient.get('/auth/me'),
}

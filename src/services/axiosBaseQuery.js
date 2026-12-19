import { apiClient } from './apiClient'

/**
 * RTK Query's default fetchBaseQuery uses fetch() and would bypass everything apiClient does.
 * This adapter sends RTK Query requests through apiClient, so they get the auth header,
 * the single-flight token refresh and the ApiError shape for free.
 */
export const axiosBaseQuery =
  () =>
  async ({ url, method = 'GET', data, params }, { signal }) => {
    try {
      const response = await apiClient({ url, method, data, params, signal })
      return { data: response.data }
    } catch (error) {
      // RTK Query keeps errors in the store, so they must be plain serializable objects.
      return {
        error: {
          status: error.status ?? null,
          code: error.code ?? 'UNKNOWN',
          message: error.message,
        },
      }
    }
  }

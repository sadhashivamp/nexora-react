import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import authReducer from '@/features/auth/authSlice'
import { baseApi } from '@/services/baseApi'

// configureStore adds Redux DevTools, the thunk middleware, and dev-only checks
// that warn about state mutations and non-serializable values.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer, // RTK Query cache
  },
  // RTK Query's middleware handles caching lifetimes, polling and refetching.
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
})

// Enables refetchOnFocus / refetchOnReconnect options on queries.
setupListeners(store.dispatch)

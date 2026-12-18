import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authSlice'

// configureStore adds Redux DevTools, the thunk middleware, and dev-only checks
// that warn about state mutations and non-serializable values.
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
})

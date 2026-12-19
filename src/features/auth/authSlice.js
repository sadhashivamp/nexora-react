import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { tokenStorage } from '@/services/tokenStorage'
import { authApi } from './authApi'
import { normalizeRole } from './permissions'

// Redux state must be plain, serializable data. ApiError is a class instance, so we copy
// only the fields the UI needs before putting an error into the store.
const toSerializableError = (error) => ({
  code: error?.code ?? 'UNKNOWN',
  status: error?.status ?? null,
  message: error?.message ?? 'Something went wrong',
})

// Tokens live in tokenStorage (read by the Axios interceptor); Redux holds who the user is.
function pickUser(data) {
  const { id, username, email, firstName, lastName, image, role } = data
  return { id, username, email, firstName, lastName, image, role: normalizeRole(role) }
}

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await authApi.login(credentials)
    tokenStorage.setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    // The login response has no role, so load the full profile: one source of truth for the user.
    const { data: profile } = await authApi.getCurrentUser()
    return pickUser(profile)
  } catch (error) {
    tokenStorage.clear()
    return rejectWithValue(toSerializableError(error))
  }
})

// On page load: if a token was saved, ask the server who it belongs to (and if it's still valid).
// An expired access token is refreshed automatically by the Axios interceptor.
export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authApi.getCurrentUser()
      return pickUser(data)
    } catch (error) {
      tokenStorage.clear() // the saved session is invalid
      return rejectWithValue(toSerializableError(error))
    }
  },
  {
    // Skip duplicate calls, e.g. StrictMode running the effect twice in development.
    condition: (_, { getState }) => {
      const { status, isRestoring } = getState().auth
      return status === 'checking' && !isRestoring
    },
  },
)

// Re-read the profile for an already signed-in user (e.g. after a role change).
export const refreshProfile = createAsyncThunk(
  'auth/refreshProfile',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authApi.getCurrentUser()
      return pickUser(data)
    } catch (error) {
      return rejectWithValue(toSerializableError(error))
    }
  },
)

const initialState = {
  user: null,
  // 'checking' until we know whether the saved token is still valid.
  status: tokenStorage.getAccessToken() ? 'checking' : 'unauthenticated',
  isRestoring: false,
  sessionExpired: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Reducers must be pure: no localStorage here. The logout thunk below does that.
    loggedOut(state) {
      state.user = null
      state.status = 'unauthenticated'
      state.sessionExpired = false
    },
    // The profile form saved new details (DummyJSON doesn't persist them, so we update our copy).
    profileUpdated(state, action) {
      if (state.user) Object.assign(state.user, action.payload)
    },
    // Dispatched by the Axios interceptor when a token refresh fails.
    sessionExpired(state) {
      state.user = null
      state.status = 'unauthenticated'
      state.sessionExpired = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        // Looks like mutation, but Immer turns it into a safe immutable update.
        state.user = action.payload
        state.status = 'authenticated'
        state.sessionExpired = false
      })
      .addCase(restoreSession.pending, (state) => {
        state.isRestoring = true
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.status = 'authenticated'
        state.isRestoring = false
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.status = 'unauthenticated'
        state.isRestoring = false
      })
      .addCase(refreshProfile.fulfilled, (state, action) => {
        state.user = action.payload
      })
  },
})

export const { loggedOut, sessionExpired, profileUpdated } = authSlice.actions

// A thunk can run side effects, then dispatch a plain action.
export const logout = () => (dispatch) => {
  tokenStorage.clear()
  dispatch(loggedOut())
}

// Selectors: components ask for exactly what they need.
export const selectCurrentUser = (state) => state.auth.user
export const selectAuthStatus = (state) => state.auth.status
export const selectSessionExpired = (state) => state.auth.sessionExpired
export const selectCurrentRole = (state) => state.auth.user?.role ?? null

export default authSlice.reducer

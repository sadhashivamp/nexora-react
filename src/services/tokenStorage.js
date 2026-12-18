// SIMULATION ONLY. localStorage is readable by any script on the page, so an XSS bug could steal
// these tokens. Real apps prefer an httpOnly cookie set by the backend (see Interview Q&A, Phase 4).
const ACCESS_TOKEN_KEY = 'nexora-access-token'
const REFRESH_TOKEN_KEY = 'nexora-refresh-token'

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const tokenStorage = {
  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),

  setTokens({ accessToken, refreshToken }) {
    try {
      if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
      if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    } catch {
      // Storage blocked: the session just won't survive a refresh.
    }
  },

  clear() {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
    } catch {
      // Nothing to clear.
    }
  },
}

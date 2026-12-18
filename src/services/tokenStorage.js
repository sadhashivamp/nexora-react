// SIMULATION ONLY. localStorage is readable by any script on the page, so an XSS bug could steal
// the token. Real apps prefer an httpOnly cookie set by the backend (see Interview Q&A, Phase 4).
const ACCESS_TOKEN_KEY = 'nexora-access-token'

export const tokenStorage = {
  getAccessToken() {
    try {
      return localStorage.getItem(ACCESS_TOKEN_KEY)
    } catch {
      return null
    }
  },
  setAccessToken(token) {
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, token)
    } catch {
      // Storage blocked: the session just won't survive a refresh.
    }
  },
  clear() {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY)
    } catch {
      // Nothing to clear.
    }
  },
}

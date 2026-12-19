// DEVELOPMENT ONLY: lets us try the app as Admin / Manager / User.
// The MSW handler for /auth/me reads this and rewrites the role in the server response,
// so the app still gets its role "from the server", exactly like production.
const DEV_ROLE_KEY = 'nexora-dev-role'

export const devRole = {
  get() {
    try {
      return localStorage.getItem(DEV_ROLE_KEY)
    } catch {
      return null
    }
  },
  set(role) {
    try {
      if (role) localStorage.setItem(DEV_ROLE_KEY, role)
      else localStorage.removeItem(DEV_ROLE_KEY)
    } catch {
      // ignore
    }
  },
}

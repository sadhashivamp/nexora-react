// Read import.meta.env in one place, so the rest of the app never touches raw strings.
const apiUrl = import.meta.env.VITE_API_URL

if (!apiUrl) {
  // Fail fast at startup instead of sending requests to "undefined/products".
  throw new Error('VITE_API_URL is not set. Add it to .env or .env.local (see .env.example).')
}

export const env = Object.freeze({
  apiUrl: apiUrl.replace(/\/+$/, ''), // no trailing slash
  enableMocks: import.meta.env.VITE_ENABLE_MOCKS === 'true', // env values are always strings
  isDev: import.meta.env.DEV,
})

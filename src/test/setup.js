import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { server } from './server'

// findBy* / waitFor give up after 1 s by default. Integration tests render the whole app, whose
// pages are lazy-loaded: on a cold, slower CI machine the first render can take longer than that
// (a test passed 3 times locally and failed on GitHub). 5 s is realistic, not a magic sleep: the
// query still returns as soon as the element appears.
configure({ asyncUtilTimeout: 5000 })

// jsdom doesn't implement every browser API our components use. Minimal stand-ins:
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })
}
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  }
}
if (!URL.createObjectURL) URL.createObjectURL = vi.fn(() => 'blob:preview')
if (!URL.revokeObjectURL) URL.revokeObjectURL = vi.fn()

// 'error': any request without a handler fails the test, so nothing silently hits the real API.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers() // drop per-test overrides
  localStorage.clear()
})
afterAll(() => server.close())

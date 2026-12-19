import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { bundleReportPlugin } from './scripts/bundleReportPlugin.js'

// Libraries that change rarely go into their own chunks. When we deploy a change to OUR code,
// browsers keep these cached (their file names, which contain a content hash, don't change).
const vendorGroups = [
  {
    name: 'react-vendor',
    test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|cookie)[\\/]/,
  },
  {
    name: 'state-vendor',
    test: /node_modules[\\/](@reduxjs|redux|redux-thunk|react-redux|reselect|immer|use-sync-external-store)[\\/]/,
  },
  { name: 'http-vendor', test: /node_modules[\\/]axios[\\/]/ },
]

// https://vite.dev/config/
export default defineConfig({
  // Where the app is served from. '/' for Vercel, Netlify and local dev. GitHub Pages serves a
  // project site from a sub-path, so its workflow builds with BASE_PATH=/nexora-react/.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), process.env.ANALYZE && bundleReportPlugin()].filter(Boolean),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Vitest reads this same config, so tests use the same `@/` alias and plugins as the app.
  test: {
    environment: 'jsdom',
    // jsdom enforces CORS like a real browser. Running the test "page" on the API's own origin makes
    // requests same-origin, so mocked responses don't each need Access-Control-Allow-* headers.
    environmentOptions: { jsdom: { url: 'https://dummyjson.com' } },
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
    testTimeout: 15_000, // whole-app integration tests can take several seconds on CI
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: vendorGroups },
      },
    },
  },
})

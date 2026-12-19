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
  plugins: [react(), tailwindcss(), process.env.ANALYZE && bundleReportPlugin()].filter(Boolean),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: vendorGroups },
      },
    },
  },
})

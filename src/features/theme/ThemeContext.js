import { createContext } from 'react'

export const ThemeContext = createContext(null)

// Keep in sync with the inline script in index.html.
export const THEME_STORAGE_KEY = 'nexora-theme'

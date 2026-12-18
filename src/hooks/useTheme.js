import { useCallback, useEffect, useState } from 'react'

// Keep in sync with the inline script in index.html.
export const THEME_STORAGE_KEY = 'nexora-theme'

// The inline script has already set the class on <html>, so we read it instead of recalculating.
function getInitialTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function useTheme() {
  // Lazy initializer: runs only on the first render.
  const [theme, setTheme] = useState(getInitialTheme)

  // Sync React state -> DOM. This is a real side effect, so useEffect is right here.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      // Saved only when the user chooses, so first-time visitors keep following their OS.
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage can be blocked (private mode); the toggle still works for this visit.
    }
  }, [theme])

  return { theme, toggleTheme }
}

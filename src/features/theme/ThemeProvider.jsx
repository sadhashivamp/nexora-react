import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { THEME_STORAGE_KEY, ThemeContext } from './ThemeContext'

const darkQuery = '(prefers-color-scheme: dark)'

function subscribeToSystemTheme(callback) {
  const media = window.matchMedia(darkQuery)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

/**
 * One theme state for the whole app (NEX-101 follow-up: before this, every useTheme() call had
 * its own state, so two toggles could disagree).
 * preference: 'light' | 'dark' | 'system'. resolved: what is actually shown.
 */
export default function ThemeProvider({ children }) {
  const [preference, setPreference] = useLocalStorage(THEME_STORAGE_KEY, 'system')
  // The OS setting is another external store: re-render when the user changes it.
  const systemIsDark = useSyncExternalStore(
    subscribeToSystemTheme,
    () => window.matchMedia(darkQuery).matches,
    () => false,
  )
  const resolved = preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference

  // Sync React state -> the DOM, which lives outside React.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
  }, [resolved])

  // Memoized: consumers re-render only when the theme really changes.
  const value = useMemo(
    () => ({
      preference,
      resolved,
      setPreference,
      toggleTheme: () => setPreference(resolved === 'dark' ? 'light' : 'dark'),
    }),
    [preference, resolved, setPreference],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}

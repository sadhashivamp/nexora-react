import { useCallback, useSyncExternalStore } from 'react'

// localStorage is an external store (it lives outside React). useSyncExternalStore is React's
// built-in way to read one: no stale values, no "tearing" in concurrent rendering, and it
// updates when ANOTHER TAB changes the value (the browser fires a `storage` event there).
const listeners = new Set()

function subscribe(callback) {
  listeners.add(callback)
  window.addEventListener('storage', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('storage', callback)
  }
}

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function useLocalStorage(key, initialValue) {
  // getSnapshot must return the same value for the same data, so we return the raw string
  // (strings compare by value) and parse it below.
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  )

  let value = initialValue
  if (raw !== null) {
    try {
      value = JSON.parse(raw)
    } catch {
      // Not JSON: an older plain-text value (e.g. dark). Use it as a string rather than crashing.
      value = raw
    }
  }

  const setValue = useCallback(
    (next) => {
      let currentValue = initialValue
      const current = read(key)
      if (current !== null) {
        try {
          currentValue = JSON.parse(current)
        } catch {
          currentValue = current
        }
      }
      const resolved = typeof next === 'function' ? next(currentValue) : next
      try {
        localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
        // storage full or blocked: keep working without persistence
      }
      listeners.forEach((listener) => listener()) // the `storage` event doesn't fire in THIS tab
    },
    // initialValue is used only as a fallback; callers pass constants.
    // oxlint-disable-next-line react/exhaustive-deps
    [key],
  )

  return [value, setValue]
}

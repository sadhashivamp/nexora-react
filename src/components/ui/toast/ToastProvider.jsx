import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CircleCheck, CircleX, Info, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { ToastContext } from './ToastContext'

const DEFAULT_DURATION = 4000

const styles = {
  success: { icon: CircleCheck, iconClass: 'text-emerald-600 dark:text-emerald-400' },
  error: { icon: CircleX, iconClass: 'text-red-600 dark:text-red-400' },
  info: { icon: Info, iconClass: 'text-brand-600 dark:text-brand-500' },
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  // Timer ids live in a ref: changing them must not cause re-renders.
  const timersRef = useRef(new Map())

  const dismiss = useCallback((id) => {
    clearTimeout(timersRef.current.get(id))
    timersRef.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (type, message, { duration = DEFAULT_DURATION } = {}) => {
      const id = crypto.randomUUID()
      // Functional update: always works on the latest list, never a stale copy.
      setToasts((current) => [...current, { id, type, message }])
      timersRef.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      )
      return id
    },
    [dismiss],
  )

  // Clear every pending timer if the provider unmounts (no leaks, no setState after unmount).
  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach(clearTimeout)
  }, [])

  // Stable value: consumers only re-render when these functions change, which is never.
  const value = useMemo(
    () => ({
      success: (message, options) => show('success', message, options),
      error: (message, options) => show('error', message, options),
      info: (message, options) => show('info', message, options),
      dismiss,
    }),
    [show, dismiss],
  )

  return (
    <ToastContext value={value}>
      {children}
      {createPortal(<ToastViewport toasts={toasts} onDismiss={dismiss} />, document.body)}
    </ToastContext>
  )
}

function ToastViewport({ toasts, onDismiss }) {
  return (
    // Always rendered, so screen readers are already watching it when a toast appears.
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onDismiss }) {
  const { icon: Icon, iconClass } = styles[toast.type]

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-lg border border-border bg-surface p-4 text-sm text-foreground shadow-lg',
      )}
    >
      <Icon className={cn('mt-0.5 size-5 shrink-0', iconClass)} aria-hidden="true" />
      <p className="flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

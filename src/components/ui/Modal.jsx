import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const sizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
}

function getFocusable(container) {
  return container ? [...container.querySelectorAll(FOCUSABLE)] : []
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  footer,
  size = 'md',
  children,
}) {
  const titleId = useId()
  const descriptionId = useId()
  const dialogRef = useRef(null)

  // Effect 1: focus, scroll lock and focus restore. Runs only when isOpen changes.
  // Kept separate from Effect 2 so a new onClose function from the parent
  // doesn't re-run this and steal focus on every parent render.
  useEffect(() => {
    if (!isOpen) return

    const previouslyFocused = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const [firstFocusable] = getFocusable(dialogRef.current)
    ;(firstFocusable ?? dialogRef.current)?.focus()

    // Cleanup runs when the modal closes or unmounts.
    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen])

  // Effect 2: keyboard. Esc closes; Tab and Shift+Tab stay inside the dialog (focus trap).
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = getFocusable(dialogRef.current)
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Hooks above always run; only the output is conditional (Rules of Hooks).
  if (!isOpen) return null

  // Portal: rendered into <body>, outside any parent with overflow:hidden or its own z-index.
  // It is still part of the React tree, so context and React events work as usual.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden="true" className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'relative w-full rounded-xl border border-border bg-surface text-foreground shadow-xl outline-none',
          sizes[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-0">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-md p-1 text-muted hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {children && <div className="p-6">{children}</div>}

        {footer && (
          <div className="flex justify-end gap-2 border-t border-border px-6 py-4">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  )
}

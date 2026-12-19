import { useId, useRef } from 'react'
import { cn } from '@/utils/cn'

/**
 * Accessible tabs (WAI-ARIA tabs pattern). Controlled: the parent owns `value`.
 * Keyboard: Left/Right move between tabs, Home/End jump to first/last.
 * tabs: [{ value, label, icon? }]
 */
export default function Tabs({ tabs, value, onChange, label, children }) {
  const baseId = useId()
  const tabRefs = useRef([])

  function handleKeyDown(event, index) {
    const last = tabs.length - 1
    const nextIndex = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (nextIndex === undefined) return
    event.preventDefault()
    onChange(tabs[nextIndex].value)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        className="flex gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.value === value
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.value}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel`}
              // Roving tabindex: only the active tab is in the Tab order; arrows move between tabs.
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                '-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-brand-500',
                isActive
                  ? 'border-brand-600 text-foreground'
                  : 'border-transparent text-muted hover:text-foreground',
              )}
            >
              {Icon && <Icon className="size-4" aria-hidden="true" />}
              {tab.label}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${value}`}
        className="pt-6"
      >
        {children}
      </div>
    </div>
  )
}

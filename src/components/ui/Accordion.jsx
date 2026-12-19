import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * items: [{ id, title, content }]
 * allowMultiple=false: opening one item closes the others.
 */
export default function Accordion({ items, allowMultiple = false }) {
  const baseId = useId()
  const [openIds, setOpenIds] = useState(() => new Set())

  function toggle(id) {
    setOpenIds((current) => {
      const next = allowMultiple ? new Set(current) : new Set()
      if (current.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="divide-y divide-border rounded-xl border border-border">
      {items.map((item) => {
        const isOpen = openIds.has(item.id)
        const buttonId = `${baseId}-button-${item.id}`
        const panelId = `${baseId}-panel-${item.id}`
        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm font-medium hover:bg-background focus-visible:outline-2 focus-visible:outline-brand-500"
              >
                {item.title}
                <ChevronDown
                  className={cn('size-4 shrink-0 transition-transform', isOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {/* `hidden` keeps the panel out of the accessibility tree when closed */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-4 pb-4 text-sm text-muted"
            >
              {item.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}

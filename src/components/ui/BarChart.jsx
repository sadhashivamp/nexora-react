import { useState } from 'react'
import { cn } from '@/utils/cn'

/**
 * Horizontal bar chart for one series (magnitude by category), built with plain HTML.
 * - One colour for every bar: there is a single series, so colour carries no extra meaning.
 * - Bars are anchored to a common baseline and get a value label at their end.
 * - Hover or focus a row to see the exact value; "View as table" shows the numbers as a table.
 * data: [{ label, value }]
 */
export default function BarChart({ data, formatValue = String, label, emptyText = 'No data' }) {
  const [activeLabel, setActiveLabel] = useState(null)
  const [showTable, setShowTable] = useState(false)
  const max = Math.max(...data.map((item) => item.value), 0)

  if (data.length === 0) return <p className="text-sm text-muted">{emptyText}</p>

  return (
    <figure>
      <div className="mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setShowTable((value) => !value)}
          className="text-xs font-medium text-muted hover:text-foreground"
          aria-pressed={showTable}
        >
          {showTable ? 'View as chart' : 'View as table'}
        </button>
      </div>

      {showTable ? (
        <table className="w-full text-sm">
          <caption className="sr-only">{label}</caption>
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="py-1 text-left font-medium">
                Category
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                Value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((item) => (
              <tr key={item.label}>
                <td className="py-1.5">{item.label}</td>
                <td className="py-1.5 text-right tabular-nums">{formatValue(item.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul aria-label={label} className="flex flex-col gap-0.5">
          {data.map((item) => {
            const percent = max > 0 ? (item.value / max) * 100 : 0
            const isActive = activeLabel === item.label
            return (
              <li
                key={item.label}
                // The whole row is the hover target, much bigger than the thin bar itself.
                tabIndex={0}
                onMouseEnter={() => setActiveLabel(item.label)}
                onMouseLeave={() => setActiveLabel(null)}
                onFocus={() => setActiveLabel(item.label)}
                onBlur={() => setActiveLabel(null)}
                aria-label={`${item.label}: ${formatValue(item.value)}`}
                className={cn(
                  'relative grid grid-cols-[8rem_1fr_4.5rem] items-center gap-3 rounded-md px-1 py-1.5 text-sm outline-none',
                  isActive && 'bg-background',
                )}
              >
                <span className="truncate text-muted" title={item.label}>
                  {item.label}
                </span>
                <span className="h-3">
                  <span
                    className={cn(
                      // 4px rounded data end, square at the baseline
                      'block h-full rounded-r-[4px] bg-brand-600 transition-opacity dark:bg-brand-500',
                      activeLabel && !isActive && 'opacity-40',
                    )}
                    style={{ width: `${Math.max(percent, 1)}%` }}
                  />
                </span>
                <span className="text-right text-xs tabular-nums">{formatValue(item.value)}</span>
                {isActive && (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute -top-8 left-36 z-10 rounded-md border border-border bg-surface px-2 py-1 text-xs whitespace-nowrap shadow-md"
                  >
                    <strong>{item.label}</strong> · {formatValue(item.value)}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <figcaption className="sr-only">{label}</figcaption>
    </figure>
  )
}

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Checkbox from './Checkbox'
import Skeleton from './Skeleton'
import { cn } from '@/utils/cn'

/**
 * Generic, reusable table. The parent owns the data and state; the table only renders.
 *
 * columns: [{ key, header, cell: (row) => node, sortKey?, align?: 'left'|'right', className? }]
 * sort:    { sortBy, order } and onSortChange(sortKey)   (optional)
 * selection: selectedIds (Set) and onSelectionChange(nextSet)   (optional)
 */
export default function DataTable({
  columns,
  rows,
  getRowId = (row) => row.id,
  isLoading = false,
  isFetching = false,
  skeletonRows = 8,
  sort,
  onSortChange,
  selectedIds,
  onSelectionChange,
  caption,
}) {
  const selectable = Boolean(selectedIds && onSelectionChange)
  const pageIds = rows.map(getRowId)
  const selectedOnPage = pageIds.filter((id) => selectedIds?.has(id)).length
  const allSelected = pageIds.length > 0 && selectedOnPage === pageIds.length

  function toggleAll() {
    // Always build a NEW Set: mutating the old one would not trigger a re-render.
    const next = new Set(selectedIds)
    pageIds.forEach((id) => (allSelected ? next.delete(id) : next.add(id)))
    onSelectionChange(next)
  }

  function toggleRow(id) {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onSelectionChange(next)
  }

  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'w-full text-left text-sm transition-opacity',
          isFetching && !isLoading && 'opacity-60',
        )}
      >
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-border text-xs tracking-wide text-muted uppercase">
          <tr>
            {selectable && (
              <th scope="col" className="w-10 px-4 py-3">
                <Checkbox
                  checked={allSelected}
                  indeterminate={selectedOnPage > 0 && !allSelected}
                  onChange={toggleAll}
                  disabled={isLoading || rows.length === 0}
                  aria-label="Select all rows on this page"
                />
              </th>
            )}
            {columns.map((column) => {
              const isSorted = sort && column.sortKey && sort.sortBy === column.sortKey
              const ariaSort = isSorted
                ? sort.order === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined
              const Icon = isSorted ? (sort.order === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={column.sortKey ? (ariaSort ?? 'none') : undefined}
                  className={cn(
                    'px-4 py-3 font-medium',
                    column.align === 'right' && 'text-right',
                    column.className,
                  )}
                >
                  {column.sortKey && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => onSortChange(column.sortKey)}
                      className="inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-500"
                    >
                      {column.header}
                      <Icon
                        className={cn('size-3.5', !isSorted && 'opacity-50')}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {isLoading
            ? Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index}>
                  {selectable && (
                    <td className="px-4 py-3">
                      <Skeleton className="size-4" />
                    </td>
                  )}
                  {columns.map((column) => (
                    <td key={column.key} className={cn('px-4 py-3', column.className)}>
                      <Skeleton
                        className={cn('h-4', column.align === 'right' ? 'ml-auto w-12' : 'w-28')}
                      />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => {
                const id = getRowId(row)
                const isSelected = selectedIds?.has(id) ?? false
                return (
                  <tr
                    key={id}
                    aria-selected={selectable ? isSelected : undefined}
                    className={cn(
                      'hover:bg-background/60',
                      isSelected && 'bg-brand-50/60 dark:bg-brand-700/15',
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleRow(id)}
                          aria-label={`Select row ${id}`}
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          'px-4 py-3',
                          column.align === 'right' && 'text-right tabular-nums',
                          column.className,
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                )
              })}
        </tbody>
      </table>
    </div>
  )
}

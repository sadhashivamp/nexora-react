import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import Skeleton from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'

function SortableHeader({ label, field, sortBy, order, onSort, className }) {
  const isActive = sortBy === field
  const Icon = isActive ? (order === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown

  return (
    <th
      scope="col"
      // aria-sort tells screen readers how the column is currently sorted
      aria-sort={isActive ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-4 py-3 font-medium', className)}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 rounded hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        {label}
        <Icon className={cn('size-3.5', !isActive && 'opacity-50')} aria-hidden="true" />
      </button>
    </th>
  )
}

export default function CustomersTable({
  customers,
  isLoading,
  isFetching,
  sortBy,
  order,
  onSort,
  pageSize,
}) {
  const location = useLocation()

  return (
    <div className="overflow-x-auto">
      <table
        className={cn(
          'w-full text-left text-sm transition-opacity',
          isFetching && !isLoading && 'opacity-60',
        )}
      >
        <thead className="border-b border-border text-xs tracking-wide text-muted uppercase">
          <tr>
            <SortableHeader
              label="Customer"
              field="firstName"
              sortBy={sortBy}
              order={order}
              onSort={onSort}
            />
            <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
              Company
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">
              Location
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
              Phone
            </th>
            <SortableHeader
              label="Age"
              field="age"
              sortBy={sortBy}
              order={order}
              onSort={onSort}
              className="text-right"
            />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {isLoading
            ? Array.from({ length: Math.min(pageSize, 10) }, (_, index) => (
                <tr key={index}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-full" />
                      <div className="flex flex-col gap-1.5">
                        <Skeleton className="h-3.5 w-32" />
                        <Skeleton className="h-3 w-44" />
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Skeleton className="h-3.5 w-28" />
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    <Skeleton className="h-3.5 w-24" />
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <Skeleton className="h-3.5 w-28" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="ml-auto h-3.5 w-8" />
                  </td>
                </tr>
              ))
            : customers.map((customer) => (
                // Stable id from the server as key, never the array index
                <tr key={customer.id} className="hover:bg-background/60">
                  <td className="px-4 py-3">
                    <Link
                      to={`/customers/${customer.id}`}
                      // Pass the current filters along, so "Back" returns to the same page and search
                      state={{ listSearch: location.search }}
                      className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-brand-500"
                    >
                      {customer.avatar ? (
                        <img
                          src={customer.avatar}
                          alt=""
                          loading="lazy"
                          className="size-9 rounded-full bg-background object-cover"
                        />
                      ) : (
                        <span className="size-9 rounded-full bg-background" />
                      )}
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">
                          {customer.name}
                        </span>
                        <span className="block truncate text-xs text-muted">{customer.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span className="block">{customer.company}</span>
                    <span className="block text-xs text-muted">{customer.jobTitle}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-muted lg:table-cell">
                    {[customer.city, customer.country].filter(Boolean).join(', ')}
                  </td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">{customer.phone}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{customer.age ?? '—'}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  )
}

import { SearchX, UsersRound } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Pagination from '@/components/ui/Pagination'
import SearchInput from '@/components/ui/SearchInput'
import Spinner from '@/components/ui/Spinner'
import { customersApi } from '@/features/customers/customersApi'
import CustomersTable from '@/features/customers/CustomersTable'
import { PAGE_SIZES, useCustomerListParams } from '@/features/customers/useCustomerListParams'
import { useFetch } from '@/hooks/useFetch'
import { formatNumber } from '@/utils/format'

export default function CustomersPage() {
  const { params, updateParams } = useCustomerListParams()
  const { q, page, pageSize, sortBy, order } = params

  // Re-fetches whenever any of these change; the previous request is aborted automatically.
  const { data, error, isLoading, isFetching, refetch } = useFetch(
    ({ signal }) => customersApi.list(params, { signal }),
    [q, page, pageSize, sortBy, order],
  )

  const customers = data?.customers ?? []
  const total = data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, total)

  // Click cycle per column: ascending -> descending -> unsorted.
  function handleSort(field) {
    if (sortBy !== field) updateParams({ sortBy: field, order: 'asc', page: 1 })
    else if (order === 'asc') updateParams({ order: 'desc', page: 1 })
    else updateParams({ sortBy: null, order: null, page: 1 })
  }

  function renderBody() {
    if (error && !data) {
      return <ErrorState title="Couldn't load customers" error={error} onRetry={refetch} />
    }
    if (!isLoading && customers.length === 0) {
      if (q) {
        return (
          <EmptyState
            icon={SearchX}
            title={`No customers match “${q}”`}
            description="Check the spelling or try a different name."
            action={
              <Button variant="secondary" onClick={() => updateParams({ q: '', page: 1 })}>
                Clear search
              </Button>
            }
          />
        )
      }
      if (page > 1) {
        return (
          <EmptyState
            title="This page is empty"
            description={`There are only ${pageCount} page(s) of results.`}
            action={
              <Button variant="secondary" onClick={() => updateParams({ page: 1 })}>
                Go to first page
              </Button>
            }
          />
        )
      }
      return <EmptyState icon={UsersRound} title="No customers yet" />
    }
    return (
      <CustomersTable
        customers={customers}
        isLoading={isLoading}
        isFetching={isFetching}
        sortBy={sortBy}
        order={order}
        onSort={handleSort}
        pageSize={pageSize}
      />
    )
  }

  return (
    <>
      <title>Customers · NEXORA</title>
      <PageHeader
        title="Customers"
        description={
          isLoading ? 'Loading…' : `${formatNumber(total)} customers${q ? ` matching “${q}”` : ''}`
        }
      />

      <Card className="mt-6">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={q}
            // replace: typing shouldn't add a history entry per search
            onSearch={(text) => updateParams({ q: text, page: 1 }, { replace: true })}
            placeholder="Search by name, email…"
            aria-label="Search customers"
            className="sm:w-80"
          />
          <div className="flex items-center gap-3">
            {isFetching && !isLoading && (
              <Spinner size="sm" label="Updating results" className="text-brand-600" />
            )}
            <label className="flex items-center gap-2 text-sm text-muted">
              Rows
              <select
                value={pageSize}
                onChange={(event) =>
                  updateParams({ pageSize: Number(event.target.value), page: 1 })
                }
                className="h-9 rounded-lg border border-border bg-surface px-2 text-sm text-foreground"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error && data && (
          // A refetch failed but we still have older results: keep them and show a banner.
          <div
            role="alert"
            className="flex items-center justify-between gap-3 bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
          >
            {error.message}
            <Button size="sm" variant="ghost" onClick={refetch}>
              Retry
            </Button>
          </div>
        )}

        {renderBody()}

        {!isLoading && total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
            <p className="text-sm text-muted">
              Showing <strong className="text-foreground">{firstItem}</strong>–
              <strong className="text-foreground">{lastItem}</strong> of{' '}
              <strong className="text-foreground">{formatNumber(total)}</strong>
            </p>
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={(next) => updateParams({ page: next })}
            />
          </div>
        )}
      </Card>
    </>
  )
}

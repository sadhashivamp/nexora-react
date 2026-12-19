import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Package, Pencil, Plus, SearchX, Trash2 } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import Pagination from '@/components/ui/Pagination'
import SearchInput from '@/components/ui/SearchInput'
import Select from '@/components/ui/Select'
import Spinner from '@/components/ui/Spinner'
import StarRating from '@/components/ui/StarRating'
import { useToast } from '@/components/ui/toast/useToast'
import Can from '@/features/auth/Can'
import { usePermission } from '@/features/auth/usePermission'
import ProductFormModal from '@/features/products/ProductFormModal'
import { PRODUCT_PAGE_SIZES, useProductListParams } from '@/features/products/productListParams'
import {
  useDeleteProductMutation,
  useGetCategoriesQuery,
  useGetProductsQuery,
} from '@/features/products/productsApi'
import { formatCurrency, formatNumber } from '@/utils/format'

function stockBadge(stock) {
  if (stock === 0) return <Badge variant="danger">Out of stock</Badge>
  if (stock < 10) return <Badge variant="warning">Low · {stock}</Badge>
  return <Badge variant="success">{stock}</Badge>
}

export default function ProductsPage() {
  const { params, updateParams } = useProductListParams()
  const { q, category, page, pageSize, sortBy, order } = params
  const location = useLocation()
  const toast = useToast()
  const canManage = usePermission('products:manage')

  // RTK Query: cached per argument. Coming back to a page you've seen shows it instantly,
  // and identical requests from different components are de-duplicated.
  const { data, error, isLoading, isFetching, refetch } = useGetProductsQuery({
    q,
    category,
    page,
    pageSize,
    sortBy,
    order,
  })
  const { data: categories = [] } = useGetCategoriesQuery()
  const [deleteProduct] = useDeleteProductMutation()

  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [formProduct, setFormProduct] = useState(null) // null = closed, {} = add, product = edit
  const [deleteTarget, setDeleteTarget] = useState(null) // { ids: [...], label }
  const [isDeleting, setIsDeleting] = useState(false)

  const products = useMemo(() => data?.products ?? [], [data])
  const total = data?.total ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const categoryName = (slug) => categories.find((item) => item.slug === slug)?.name ?? slug

  function handleSort(field) {
    if (sortBy !== field) updateParams({ sortBy: field, order: 'asc', page: 1 })
    else if (order === 'asc') updateParams({ order: 'desc', page: 1 })
    else updateParams({ sortBy: null, order: null, page: 1 })
  }

  async function confirmDelete() {
    setIsDeleting(true)
    const targets = products.filter((product) => deleteTarget.ids.includes(product.id))
    // allSettled: one failure must not hide the others' results.
    const results = await Promise.allSettled(
      targets.map((product) =>
        deleteProduct({ id: product.id, isLocal: product.isLocal }).unwrap(),
      ),
    )
    const failed = results.filter((result) => result.status === 'rejected').length
    const deleted = results.length - failed

    if (deleted)
      toast.success(`Deleted ${deleted} product${deleted === 1 ? '' : 's'} (demo API: not saved)`)
    if (failed)
      toast.error(
        `${failed} product${failed === 1 ? '' : 's'} could not be deleted and were restored`,
      )

    setSelectedIds((current) => {
      const next = new Set(current)
      deleteTarget.ids.forEach((id) => next.delete(id))
      return next
    })
    setIsDeleting(false)
    setDeleteTarget(null)
  }

  const columns = [
    {
      key: 'product',
      header: 'Product',
      sortKey: 'title',
      cell: (product) => (
        <Link
          to={`/products/${product.id}`}
          state={{ listSearch: location.search }}
          className="flex items-center gap-3 rounded focus-visible:outline-2 focus-visible:outline-brand-500"
        >
          {product.thumbnail ? (
            <img
              src={product.thumbnail}
              alt=""
              loading="lazy"
              className="size-10 rounded-lg bg-background object-contain"
            />
          ) : (
            <span className="size-10 rounded-lg bg-background" />
          )}
          <span className="min-w-0">
            <span className="block truncate font-medium">{product.title}</span>
            <span className="block truncate text-xs text-muted">
              {product.brand || categoryName(product.category)}
            </span>
          </span>
          {product.isLocal && <Badge variant="brand">New</Badge>}
        </Link>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      className: 'hidden md:table-cell',
      cell: (product) => <span className="text-muted">{categoryName(product.category)}</span>,
    },
    {
      key: 'rating',
      header: 'Rating',
      sortKey: 'rating',
      className: 'hidden lg:table-cell',
      cell: (product) => <StarRating value={product.rating} size="sm" />,
    },
    {
      key: 'stock',
      header: 'Stock',
      sortKey: 'stock',
      className: 'hidden sm:table-cell',
      cell: (product) => stockBadge(product.stock),
    },
    {
      key: 'price',
      header: 'Price',
      sortKey: 'price',
      align: 'right',
      cell: (product) => formatCurrency(product.price),
    },
    ...(canManage
      ? [
          {
            key: 'actions',
            header: <span className="sr-only">Actions</span>,
            align: 'right',
            cell: (product) => (
              <span className="inline-flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFormProduct(product)}
                  aria-label={`Edit ${product.title}`}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setDeleteTarget({ ids: [product.id], label: `“${product.title}”` })
                  }
                  aria-label={`Delete ${product.title}`}
                >
                  <Trash2 className="size-4 text-red-600" aria-hidden="true" />
                </Button>
              </span>
            ),
          },
        ]
      : []),
  ]

  function renderBody() {
    if (error && !data)
      return <ErrorState title="Couldn't load products" error={error} onRetry={refetch} />
    if (!isLoading && products.length === 0) {
      return q || category ? (
        <EmptyState
          icon={SearchX}
          title="No products match these filters"
          action={
            <Button
              variant="secondary"
              onClick={() => updateParams({ q: '', category: '', page: 1 })}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <EmptyState icon={Package} title="No products yet" />
      )
    }
    return (
      <DataTable
        caption="Products"
        columns={columns}
        rows={products}
        isLoading={isLoading}
        isFetching={isFetching}
        skeletonRows={Math.min(pageSize, 10)}
        sort={{ sortBy, order }}
        onSortChange={handleSort}
        selectedIds={canManage ? selectedIds : undefined}
        onSelectionChange={canManage ? setSelectedIds : undefined}
      />
    )
  }

  return (
    <>
      <title>Products · NEXORA</title>
      <PageHeader
        title="Products"
        description={isLoading ? 'Loading…' : `${formatNumber(total)} products`}
        actions={
          <Can permission="products:manage">
            <Button
              onClick={() => setFormProduct({})}
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
            >
              Add product
            </Button>
          </Can>
        }
      />

      <Card className="mt-6">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <SearchInput
              value={q}
              onSearch={(text) => updateParams({ q: text, page: 1 }, { replace: true })}
              placeholder="Search products…"
              aria-label="Search products"
              className="sm:w-72"
            />
            <div className="sm:w-56">
              <Select
                aria-label="Filter by category"
                value={category}
                onChange={(event) => updateParams({ category: event.target.value, page: 1 })}
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isFetching && !isLoading && (
              <Spinner size="sm" label="Updating" className="text-brand-600" />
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
                {PRODUCT_PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between gap-3 border-b border-border bg-brand-50 px-4 py-2 text-sm dark:bg-brand-700/20">
            <span>
              <strong>{selectedIds.size}</strong> selected
            </span>
            <span className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>
                Clear
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() =>
                  setDeleteTarget({ ids: [...selectedIds], label: `${selectedIds.size} products` })
                }
                leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
              >
                Delete selected
              </Button>
            </span>
          </div>
        )}

        {renderBody()}

        {!isLoading && total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
            <p className="text-sm text-muted">
              Page {page} of {pageCount}
            </p>
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={(next) => updateParams({ page: next })}
            />
          </div>
        )}
      </Card>

      {/* Conditional mount: each open gets a fresh form and fresh state */}
      {formProduct && (
        <ProductFormModal
          product={formProduct.id ? formProduct : null}
          onClose={() => setFormProduct(null)}
        />
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.label ?? ''}?`}
        description="Rows disappear right away (optimistic update) and come back if the server refuses."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete} isLoading={isDeleting}>
              Delete
            </Button>
          </>
        }
      />
    </>
  )
}

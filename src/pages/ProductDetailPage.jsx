import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, PackageX, Pencil, Trash2 } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import ImageCarousel from '@/components/ui/ImageCarousel'
import Modal from '@/components/ui/Modal'
import Skeleton from '@/components/ui/Skeleton'
import StarRating from '@/components/ui/StarRating'
import { useToast } from '@/components/ui/toast/useToast'
import Can from '@/features/auth/Can'
import ProductFormModal from '@/features/products/ProductFormModal'
import { useDeleteProductMutation, useGetProductQuery } from '@/features/products/productsApi'
import { formatCurrency, formatDate } from '@/utils/format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const backTo = `/products${location.state?.listSearch ?? ''}`
  const isValidId = /^\d+$/.test(id)

  // `skip` stops RTK Query from requesting an id we already know is invalid.
  const { data: product, error, isLoading, refetch } = useGetProductQuery(id, { skip: !isValidId })
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const backLink = (
    <Link
      to={backTo}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" /> Products
    </Link>
  )

  if (!isValidId || error?.code === 'NOT_FOUND') {
    return (
      <>
        {backLink}
        <Card className="mt-6">
          <EmptyState
            icon={PackageX}
            title="Product not found"
            description={`There is no product with id “${id}”.`}
          />
        </Card>
      </>
    )
  }
  if (error) {
    return (
      <>
        {backLink}
        <Card className="mt-6">
          <ErrorState title="Couldn't load this product" error={error} onRetry={refetch} />
        </Card>
      </>
    )
  }
  if (isLoading || !product) {
    return (
      <>
        {backLink}
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </>
    )
  }

  const finalPrice = product.price * (1 - product.discountPercentage / 100)

  async function handleDelete() {
    try {
      await deleteProduct({ id: product.id, isLocal: product.isLocal }).unwrap()
      toast.success(`“${product.title}” was deleted (demo API: not saved)`)
      navigate(backTo, { replace: true })
    } catch (deleteError) {
      toast.error(deleteError.message)
      setIsDeleteOpen(false)
    }
  }

  return (
    <>
      <title>{`${product.title} · Products · NEXORA`}</title>
      {backLink}

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <ImageCarousel images={product.images} alt={product.title} />

        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted capitalize">
                {product.category.replaceAll('-', ' ')}
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">{product.title}</h1>
              {product.brand && <p className="text-sm text-muted">by {product.brand}</p>}
            </div>
            <Can permission="products:manage">
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setIsEditOpen(true)}
                  leftIcon={<Pencil className="size-4" aria-hidden="true" />}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setIsDeleteOpen(true)}
                  leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
                >
                  Delete
                </Button>
              </div>
            </Can>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <StarRating value={product.rating} />
            <span className="text-sm text-muted">
              {product.rating.toFixed(1)} · {product.reviews.length} reviews
            </span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular-nums">
              {formatCurrency(finalPrice)}
            </span>
            {product.discountPercentage > 0 && (
              <>
                <span className="text-muted line-through">{formatCurrency(product.price)}</span>
                <Badge variant="success">−{Math.round(product.discountPercentage)}%</Badge>
              </>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted">Stock</dt>
              <dd>{product.stock} units</dd>
            </div>
            {product.sku && (
              <div>
                <dt className="text-muted">SKU</dt>
                <dd>{product.sku}</dd>
              </div>
            )}
            {product.shippingInformation && (
              <div>
                <dt className="text-muted">Shipping</dt>
                <dd>{product.shippingInformation}</dd>
              </div>
            )}
            {product.warrantyInformation && (
              <div>
                <dt className="text-muted">Warranty</dt>
                <dd>{product.warrantyInformation}</dd>
              </div>
            )}
          </dl>

          {product.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <li key={tag}>
                  <Badge>{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Card className="mt-10">
        <Card.Header>
          <Card.Title as="h2">Reviews</Card.Title>
        </Card.Header>
        <Card.Content>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-muted">No reviews yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {product.reviews.map((review) => (
                <li
                  key={`${review.reviewerEmail}-${review.date}`}
                  className="py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">{review.reviewerName}</span>
                    <span className="text-xs text-muted">{formatDate(review.date)}</span>
                  </div>
                  <StarRating value={review.rating} size="sm" />
                  <p className="mt-1 text-sm">{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </Card.Content>
      </Card>

      {isEditOpen && <ProductFormModal product={product} onClose={() => setIsEditOpen(false)} />}

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => !isDeleting && setIsDeleteOpen(false)}
        title={`Delete “${product.title}”?`}
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
              Delete
            </Button>
          </>
        }
      />
    </>
  )
}

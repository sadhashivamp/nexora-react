import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, Mail, MapPin, Phone, ShoppingBag, Trash2, UserX } from 'lucide-react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Modal from '@/components/ui/Modal'
import Skeleton from '@/components/ui/Skeleton'
import { useToast } from '@/components/ui/toast/useToast'
import Can from '@/features/auth/Can'
import { customersApi } from '@/features/customers/customersApi'
import { useFetch } from '@/hooks/useFetch'
import { formatCurrency, formatDate } from '@/utils/format'

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm">{children || '—'}</dd>
      </div>
    </div>
  )
}

export default function CustomerDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Return to the exact list page and search the user came from.
  const backTo = `/customers${location.state?.listSearch ?? ''}`
  const isValidId = /^\d+$/.test(id)

  // Profile and orders don't depend on each other, so fetch them in PARALLEL.
  // (If orders needed something from the profile, they would have to wait: sequential.)
  const { data, error, isLoading, refetch } = useFetch(
    async ({ signal }) => {
      if (!isValidId) throw Object.assign(new Error('Customer not found'), { code: 'NOT_FOUND' })
      const [customer, orders] = await Promise.all([
        customersApi.get(id, { signal }),
        customersApi.getOrders(id, { signal }),
      ])
      return { customer, orders }
    },
    [id],
  )

  async function handleDelete() {
    setIsDeleting(true)
    try {
      await customersApi.remove(id)
      toast.success(`${data.customer.name} was deleted (demo API: not saved)`)
      navigate(backTo, { replace: true })
    } catch (deleteError) {
      toast.error(deleteError.message)
      setIsDeleting(false)
      setIsDeleteOpen(false)
    }
  }

  const backLink = (
    <Link
      to={backTo}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" /> Customers
    </Link>
  )

  if (error) {
    return (
      <>
        {backLink}
        <Card className="mt-6">
          {error.code === 'NOT_FOUND' ? (
            <EmptyState
              icon={UserX}
              title="Customer not found"
              description={`There is no customer with id “${id}”.`}
              action={
                <Link to={backTo} className="text-sm font-medium text-brand-600">
                  Back to customers
                </Link>
              }
            />
          ) : (
            <ErrorState title="Couldn't load this customer" error={error} onRetry={refetch} />
          )}
        </Card>
      </>
    )
  }

  if (isLoading) {
    return (
      <>
        {backLink}
        <div className="mt-6 flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[20rem_1fr]">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </>
    )
  }

  const { customer, orders } = data
  const lifetimeValue = orders.reduce((sum, order) => sum + order.discountedTotal, 0)

  return (
    <>
      <title>{`${customer.name} · Customers · NEXORA`}</title>
      {backLink}

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {customer.avatar && (
            <img
              src={customer.avatar}
              alt=""
              className="size-16 rounded-full bg-surface object-cover"
            />
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{customer.name}</h1>
            <p className="text-sm text-muted">
              {customer.jobTitle} {customer.company !== '—' && `at ${customer.company}`}
            </p>
          </div>
        </div>
        {/* UI-level permission: only Admin and Manager can delete */}
        <Can permission="customers:delete">
          <Button
            variant="danger"
            onClick={() => setIsDeleteOpen(true)}
            leftIcon={<Trash2 className="size-4" aria-hidden="true" />}
          >
            Delete
          </Button>
        </Can>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[20rem_1fr]">
        <Card>
          <Card.Header>
            <Card.Title as="h2">Contact</Card.Title>
          </Card.Header>
          <Card.Content>
            <dl className="flex flex-col gap-4">
              <DetailRow icon={Mail} label="Email">
                <a
                  href={`mailto:${customer.email}`}
                  className="text-brand-600 hover:underline dark:text-brand-500"
                >
                  {customer.email}
                </a>
              </DetailRow>
              <DetailRow icon={Phone} label="Phone">
                {customer.phone}
              </DetailRow>
              <DetailRow icon={MapPin} label="Address">
                {[customer.address, customer.city, customer.state, customer.country]
                  .filter(Boolean)
                  .join(', ')}
              </DetailRow>
              <DetailRow icon={Building2} label="Company">
                {customer.company}
                {customer.department && (
                  <span className="block text-xs text-muted">{customer.department}</span>
                )}
              </DetailRow>
            </dl>
            <p className="mt-6 text-xs text-muted">
              Born {formatDate(customer.birthDate)} · {customer.age} years
            </p>
          </Card.Content>
        </Card>

        <Card>
          <Card.Header className="flex-row items-center justify-between">
            <div>
              <Card.Title as="h2">Orders</Card.Title>
              <Card.Description>
                {orders.length} {orders.length === 1 ? 'order' : 'orders'} · lifetime value{' '}
                {formatCurrency(lifetimeValue)}
              </Card.Description>
            </div>
          </Card.Header>
          <Card.Content>
            {orders.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="This customer hasn't ordered anything."
              />
            ) : (
              <ul className="flex flex-col gap-3">
                {orders.map((order) => (
                  <li key={order.id} className="rounded-lg border border-border p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">Order #{order.id}</span>
                      <span className="flex items-center gap-2">
                        {order.discountedTotal < order.total && (
                          <span className="text-xs text-muted line-through">
                            {formatCurrency(order.total)}
                          </span>
                        )}
                        <span className="font-semibold tabular-nums">
                          {formatCurrency(order.discountedTotal)}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {order.totalProducts} products · {order.totalQuantity} items
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {order.products.slice(0, 4).map((product) => (
                        <li key={product.id}>
                          <Badge>
                            {product.quantity}× {product.title}
                          </Badge>
                        </li>
                      ))}
                      {order.products.length > 4 && (
                        <li>
                          <Badge variant="brand">+{order.products.length - 4} more</Badge>
                        </li>
                      )}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </Card.Content>
        </Card>
      </div>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => !isDeleting && setIsDeleteOpen(false)}
        title={`Delete ${customer.name}?`}
        description="This customer and their order history will be removed. This can't be undone."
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

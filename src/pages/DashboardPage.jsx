import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { DollarSign, Package, ShoppingCart, Star, UsersRound } from 'lucide-react'
import PageHeader from '@/components/common/PageHeader'
import Badge from '@/components/ui/Badge'
import BarChart from '@/components/ui/BarChart'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Skeleton from '@/components/ui/Skeleton'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { loadDashboard } from '@/features/dashboard/dashboardApi'
import GitHubWidget from '@/features/dashboard/GitHubWidget'
import WeatherWidget from '@/features/dashboard/WeatherWidget'
import { useFetch } from '@/hooks/useFetch'
import { formatCurrency, formatNumber } from '@/utils/format'

function KpiCard({ icon: Icon, label, value, hint, section, isLoading }) {
  return (
    <Card>
      <Card.Content className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted">{label}</p>
          {isLoading ? (
            <Skeleton className="mt-2 h-8 w-24" />
          ) : section?.error ? (
            // Each card fails on its own: the rest of the dashboard still works.
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">Couldn&apos;t load</p>
          ) : (
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          )}
          {hint && !isLoading && !section?.error && (
            <p className="mt-1 text-xs text-muted">{hint}</p>
          )}
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-700/30 dark:text-brand-100">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </Card.Content>
    </Card>
  )
}

export default function DashboardPage() {
  const user = useSelector(selectCurrentUser)
  const { data, isLoading, refetch } = useFetch(loadDashboard, [])
  const customers = data?.customers
  const products = data?.products
  const orders = data?.orders
  const anyError = customers?.error || products?.error || orders?.error

  return (
    <>
      <title>Dashboard · NEXORA</title>
      <PageHeader
        title={`Welcome back${user ? `, ${user.firstName}` : ''}`}
        description="Key numbers for your business at a glance."
        actions={
          anyError && (
            <Button variant="secondary" onClick={refetch}>
              Retry failed cards
            </Button>
          )
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={DollarSign}
          label="Revenue"
          value={formatCurrency(orders?.data?.revenue)}
          hint={orders?.data && `Avg. order ${formatCurrency(orders.data.averageOrderValue)}`}
          section={orders}
          isLoading={isLoading}
        />
        <KpiCard
          icon={ShoppingCart}
          label="Orders"
          value={formatNumber(orders?.data?.count)}
          hint="Cancelled orders excluded from revenue"
          section={orders}
          isLoading={isLoading}
        />
        <KpiCard
          icon={UsersRound}
          label="Customers"
          value={formatNumber(customers?.data?.total)}
          section={customers}
          isLoading={isLoading}
        />
        <KpiCard
          icon={Package}
          label="Products"
          value={formatNumber(products?.data?.total)}
          hint={products?.data && `${products.data.lowStock.length} low on stock`}
          section={products}
          isLoading={isLoading}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <Card.Header>
            <Card.Title>Products by category</Card.Title>
            <Card.Description>Top 7 categories, the rest grouped as “other”</Card.Description>
          </Card.Header>
          <Card.Content>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : products?.error ? (
              <p className="text-sm text-muted">{products.error.message}</p>
            ) : (
              <BarChart
                label="Number of products per category"
                data={products.data.categoryChart}
                formatValue={formatNumber}
              />
            )}
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>Revenue by order status</Card.Title>
            <Card.Description>Order statuses are demo data</Card.Description>
          </Card.Header>
          <Card.Content>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : orders?.error ? (
              <p className="text-sm text-muted">{orders.error.message}</p>
            ) : (
              <BarChart
                label="Revenue per order status"
                data={orders.data.revenueByStatus}
                formatValue={formatCurrency}
              />
            )}
          </Card.Content>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <Card.Header>
            <Card.Title>Low stock</Card.Title>
            <Card.Description>
              {products?.data && (
                <span className="inline-flex items-center gap-1">
                  <Star className="size-3" aria-hidden="true" /> Average rating{' '}
                  {products.data.averageRating.toFixed(2)}
                </span>
              )}
            </Card.Description>
          </Card.Header>
          <Card.Content>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : products?.error ? (
              <p className="text-sm text-muted">Couldn&apos;t load stock levels.</p>
            ) : products.data.lowStock.length === 0 ? (
              <p className="text-sm text-muted">Everything is well stocked.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {products.data.lowStock.slice(0, 6).map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-2 py-2 text-sm"
                  >
                    <Link to={`/products/${product.id}`} className="truncate hover:underline">
                      {product.title}
                    </Link>
                    <Badge variant={product.stock === 0 ? 'danger' : 'warning'}>
                      {product.stock} left
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card.Content>
        </Card>
        <WeatherWidget />
        <GitHubWidget />
      </div>
    </>
  )
}

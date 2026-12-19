import { apiClient } from '@/services/apiClient'
import { toOrder } from '@/features/orders/orderModel'

/**
 * Loads the three data sources in PARALLEL with Promise.allSettled.
 * Promise.all would fail the whole dashboard if any one request failed;
 * allSettled lets each card show its own data or its own error.
 */
export async function loadDashboard({ signal }) {
  const [customers, products, orders] = await Promise.allSettled([
    apiClient.get('/users', { params: { limit: 1, select: 'id' }, signal }),
    apiClient.get('/products', {
      params: { limit: 0, select: 'title,category,stock,rating,price' },
      signal,
    }),
    apiClient.get('/carts', { params: { limit: 0 }, signal }),
  ])

  const settle = (result, map) =>
    result.status === 'fulfilled'
      ? { data: map(result.value.data), error: null }
      : { data: null, error: result.reason }

  return {
    customers: settle(customers, (data) => ({ total: data?.total ?? 0 })),
    products: settle(products, (data) => summariseProducts(data?.products ?? [], data?.total ?? 0)),
    orders: settle(orders, (data) => summariseOrders((data?.carts ?? []).map(toOrder))),
  }
}

export function summariseProducts(products, total) {
  // reduce: one pass to group products by category and count them
  const byCategory = products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1
    return counts
  }, {})

  const sorted = Object.entries(byCategory)
    .map(([slug, value]) => ({ label: slug.replaceAll('-', ' '), value }))
    .sort((a, b) => b.value - a.value)

  // Show the top 7 and fold the rest into "Other", so the chart stays readable.
  const top = sorted.slice(0, 7)
  const otherTotal = sorted.slice(7).reduce((sum, item) => sum + item.value, 0)
  const categoryChart = otherTotal > 0 ? [...top, { label: 'other', value: otherTotal }] : top

  const lowStock = products
    .filter((product) => product.stock < 10)
    .sort((a, b) => a.stock - b.stock)
  const averageRating = products.length
    ? products.reduce((sum, product) => sum + product.rating, 0) / products.length
    : 0

  return { total, categoryChart, lowStock, averageRating }
}

export function summariseOrders(orders) {
  const revenue = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.discountedTotal, 0)

  const byStatus = orders.reduce((totals, order) => {
    totals[order.status] = (totals[order.status] ?? 0) + order.discountedTotal
    return totals
  }, {})

  return {
    count: orders.length,
    revenue,
    averageOrderValue: orders.length ? revenue / orders.length : 0,
    revenueByStatus: Object.entries(byStatus)
      .map(([status, value]) => ({ label: status, value }))
      .sort((a, b) => b.value - a.value),
  }
}

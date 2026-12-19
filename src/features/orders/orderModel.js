// DummyJSON carts have no status or date. We derive stable demo values from the id,
// so the same order always shows the same status and date.
export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export const STATUS_LABELS = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export const STATUS_BADGE = {
  pending: 'warning',
  processing: 'brand',
  shipped: 'brand',
  delivered: 'success',
  cancelled: 'danger',
}

const DAY = 24 * 60 * 60 * 1000
const BASE_DATE = Date.UTC(2026, 11, 1) // fixed, so demo dates don't move every day

export function toOrder(cart) {
  return {
    id: cart.id,
    customerId: cart.userId,
    status: ORDER_STATUSES[cart.id % ORDER_STATUSES.length],
    placedAt: new Date(BASE_DATE - cart.id * 1.7 * DAY).toISOString(),
    total: cart.total ?? 0,
    discountedTotal: cart.discountedTotal ?? cart.total ?? 0,
    totalProducts: cart.totalProducts ?? 0,
    totalQuantity: cart.totalQuantity ?? 0,
    products: (cart.products ?? []).map((product) => ({
      id: product.id,
      title: product.title,
      price: product.price,
      quantity: product.quantity,
      total: product.total,
      thumbnail: product.thumbnail,
    })),
  }
}

// Deterministic pseudo-random generator, so the 10,000-row archive is identical on every load.
function seededRandom(seed) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const FIRST_NAMES = [
  'Emily',
  'Michael',
  'Sophia',
  'James',
  'Olivia',
  'Arjun',
  'Priya',
  'Liam',
  'Ava',
  'Noah',
  'Kavya',
  'Ethan',
]
const LAST_NAMES = [
  'Johnson',
  'Williams',
  'Brown',
  'Sharma',
  'Reddy',
  'Garcia',
  'Miller',
  'Davis',
  'Rao',
  'Wilson',
]

export function generateArchive(count) {
  const random = seededRandom(42)
  return Array.from({ length: count }, (_, index) => {
    const id = 100000 + index
    const name = `${FIRST_NAMES[Math.floor(random() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(random() * LAST_NAMES.length)]}`
    return {
      id,
      customer: name,
      status: ORDER_STATUSES[Math.floor(random() * ORDER_STATUSES.length)],
      placedAt: new Date(BASE_DATE - index * 0.37 * DAY).toISOString(),
      items: 1 + Math.floor(random() * 9),
      total: Math.round((20 + random() * 1980) * 100) / 100,
    }
  })
}

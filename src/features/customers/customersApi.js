import { apiClient } from '@/services/apiClient'

// NEXORA "customers" are DummyJSON users.
const LIST_FIELDS = 'firstName,lastName,email,phone,image,age,company,address'

// The API's shape can change or be wrong. Map it once into the shape our UI expects,
// with safe fallbacks, so components never crash on a missing nested field.
function toCustomer(user) {
  return {
    id: user.id,
    name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || 'Unknown',
    firstName: user.firstName ?? '',
    lastName: user.lastName ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    avatar: user.image ?? null,
    age: user.age ?? null,
    birthDate: user.birthDate ?? null,
    gender: user.gender ?? null,
    company: user.company?.name ?? '—',
    jobTitle: user.company?.title ?? '',
    department: user.company?.department ?? '',
    city: user.address?.city ?? '',
    state: user.address?.state ?? '',
    country: user.address?.country ?? '',
    address: user.address?.address ?? '',
  }
}

export const customersApi = {
  async list({ q, page, pageSize, sortBy, order }, { signal }) {
    const params = { limit: pageSize, skip: (page - 1) * pageSize, select: LIST_FIELDS }
    if (sortBy) {
      params.sortBy = sortBy
      params.order = order
    }
    if (q) params.q = q

    const { data } = await apiClient.get(q ? '/users/search' : '/users', { params, signal })
    return {
      // `?? []` guards against { users: null } and similar surprises from the server
      customers: (data?.users ?? []).map(toCustomer),
      total: Number.isFinite(data?.total) ? data.total : 0,
    }
  },

  async get(id, { signal }) {
    const { data } = await apiClient.get(`/users/${id}`, { signal })
    return toCustomer(data)
  },

  async getOrders(id, { signal }) {
    const { data } = await apiClient.get(`/users/${id}/carts`, { signal })
    return (data?.carts ?? []).map((cart) => ({
      id: cart.id,
      total: cart.total ?? 0,
      discountedTotal: cart.discountedTotal ?? cart.total ?? 0,
      totalProducts: cart.totalProducts ?? cart.products?.length ?? 0,
      totalQuantity: cart.totalQuantity ?? 0,
      products: (cart.products ?? []).map((product) => ({
        id: product.id,
        title: product.title,
        quantity: product.quantity,
        total: product.total,
        thumbnail: product.thumbnail,
      })),
    }))
  },

  // DummyJSON simulates the delete and returns { isDeleted: true } but does not persist it.
  async remove(id) {
    const { data } = await apiClient.delete(`/users/${id}`)
    return data
  },
}

import { apiClient } from '@/services/apiClient'
import { toOrder } from './orderModel'

export const ordersApi = {
  async getPage({ skip, limit }, { signal } = {}) {
    const { data } = await apiClient.get('/carts', { params: { skip, limit }, signal })
    return {
      orders: (data?.carts ?? []).map(toOrder),
      total: Number.isFinite(data?.total) ? data.total : 0,
    }
  },

  // DummyJSON carts have no status field. We send a real (simulated) update so the network,
  // latency and failure behaviour are real, and keep the status on the client.
  async updateStatus(id, status) {
    await apiClient.put(`/carts/${id}`, { merge: true, products: [] })
    return { id, status }
  },
}

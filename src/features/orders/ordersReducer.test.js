import { describe, expect, it } from 'vitest'
import { toOrder } from './orderModel'
import { ordersReducer } from './useInfiniteOrders'

const empty = { orders: [], total: null, status: 'idle', error: null }

describe('ordersReducer', () => {
  it('ignores a page that arrives twice (de-duplicates by id)', () => {
    const page = [1, 2, 3].map((id) => toOrder({ id }))
    let state = ordersReducer(empty, { type: 'loadSuccess', orders: page, total: 10 })
    state = ordersReducer(state, { type: 'loadSuccess', orders: page, total: 10 })
    expect(state.orders).toHaveLength(3)
  })

  it('changes one order’s status without touching the others (immutably)', () => {
    const state = ordersReducer(empty, {
      type: 'loadSuccess',
      orders: [toOrder({ id: 1 }), toOrder({ id: 2 })],
      total: 2,
    })
    const next = ordersReducer(state, { type: 'statusChanged', id: 2, status: 'delivered' })
    expect(next.orders[1].status).toBe('delivered')
    expect(next.orders[0]).toBe(state.orders[0]) // same object: unchanged rows are not recreated
    expect(state.orders[1].status).not.toBe('delivered') // the old state was not mutated
  })
})

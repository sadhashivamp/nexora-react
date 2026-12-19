import { describe, expect, it } from 'vitest'
import { productSchema } from './productSchema'

const valid = {
  title: 'Headphones',
  category: 'audio',
  description: 'Great sound and comfort',
  price: '19.99',
  discountPercentage: '10',
  stock: '5',
}

describe('productSchema', () => {
  it('coerces number inputs (HTML gives strings) into numbers', () => {
    const result = productSchema.parse(valid)
    expect(result.price).toBe(19.99)
    expect(result.stock).toBe(5)
  })

  it('rejects big discounts when stock is low (cross-field rule)', () => {
    const result = productSchema.safeParse({ ...valid, discountPercentage: '60', stock: '3' })
    expect(result.success).toBe(false)
    expect(result.error.issues[0].path).toEqual(['discountPercentage'])
  })

  it('rejects images that are too large', () => {
    const bigFile = new File(['x'.repeat(2 * 1024 * 1024)], 'big.png', { type: 'image/png' })
    const result = productSchema.safeParse({ ...valid, image: bigFile })
    expect(result.error.issues[0].message).toBe('The image must be 1 MB or smaller')
  })
})

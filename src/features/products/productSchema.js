import { z } from 'zod'

export const MAX_IMAGE_BYTES = 1024 * 1024 // 1 MB
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']

// One schema for the whole form; each step validates only its own fields (see STEP_FIELDS).
export const productSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(80, 'Keep the title under 80 characters'),
    category: z.string().min(1, 'Choose a category'),
    brand: z
      .string()
      .trim()
      .max(40, 'Keep the brand under 40 characters')
      .optional()
      .or(z.literal('')),
    description: z.string().trim().min(10, 'Describe the product in at least 10 characters'),
    // HTML inputs give strings; z.coerce turns "19.99" into 19.99 before validating.
    price: z.coerce
      .number({ message: 'Enter a price' })
      .positive('Price must be more than 0')
      .max(100000, 'Price looks too high'),
    discountPercentage: z.coerce
      .number()
      .min(0, 'Discount can’t be negative')
      .max(90, 'Discount can be at most 90%'),
    stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock can’t be negative'),
    image: z
      .any()
      .optional()
      .refine((file) => !file || IMAGE_TYPES.includes(file.type), 'Use a PNG, JPG or WebP image')
      .refine((file) => !file || file.size <= MAX_IMAGE_BYTES, 'The image must be 1 MB or smaller'),
  })
  // Cross-field rule: a big discount needs enough stock to be worth promoting.
  .refine((values) => values.discountPercentage <= 50 || values.stock >= 10, {
    path: ['discountPercentage'],
    message: 'Discounts above 50% need at least 10 items in stock',
  })

export const STEP_FIELDS = [
  ['title', 'category', 'brand', 'description'],
  ['price', 'discountPercentage', 'stock'],
  ['image'],
]

export const STEPS = ['Basics', 'Pricing & stock', 'Image']

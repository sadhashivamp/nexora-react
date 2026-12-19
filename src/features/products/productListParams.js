import { useListParams } from '@/hooks/useListParams'

export const PRODUCT_PAGE_SIZES = [10, 20, 50]
const SORTABLE_FIELDS = ['title', 'price', 'rating', 'stock']

export function useProductListParams() {
  return useListParams({
    pageSizes: PRODUCT_PAGE_SIZES,
    sortableFields: SORTABLE_FIELDS,
    filters: ['category'],
  })
}

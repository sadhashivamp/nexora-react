import { useListParams } from '@/hooks/useListParams'

export const PAGE_SIZES = [10, 20, 50]
const SORTABLE_FIELDS = ['firstName', 'age']

export function useCustomerListParams() {
  return useListParams({ pageSizes: PAGE_SIZES, sortableFields: SORTABLE_FIELDS })
}

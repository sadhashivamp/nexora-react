// Intl formatters are relatively expensive to create, so build them once and reuse.
const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const numberFormatter = new Intl.NumberFormat('en-US')
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

export const formatCurrency = (value) => currencyFormatter.format(value ?? 0)
export const formatNumber = (value) => numberFormatter.format(value ?? 0)

export function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

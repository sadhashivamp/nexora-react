import { cn } from '@/utils/cn'

// Grey placeholder shaped like the content: the page feels faster than a lone spinner.
export default function Skeleton({ className }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-border/70', className)} />
  )
}

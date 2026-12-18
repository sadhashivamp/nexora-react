import { cn } from '@/utils/cn'

const variants = {
  neutral: 'bg-background text-muted ring-border',
  brand: 'bg-brand-50 text-brand-700 ring-brand-500/30 dark:bg-brand-700/30 dark:text-brand-100',
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  warning: 'bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300',
  danger: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-300',
}

export default function Badge({ variant = 'neutral', className, children, ...rest }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  )
}

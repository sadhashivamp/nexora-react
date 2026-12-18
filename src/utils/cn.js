import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Join class names conditionally, and let later Tailwind classes win over earlier ones.
 * cn('px-4 py-2', isActive && 'bg-brand-600', className)
 * cn('px-4', 'px-2') -> 'px-2'  (plain string joining would keep both, and CSS order would decide)
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

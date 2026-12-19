import { cn } from '@/utils/cn'

// `indeterminate` can't be set with an HTML attribute, only through the DOM property,
// so a ref callback sets it on every render.
export default function Checkbox({ indeterminate = false, className, ...rest }) {
  return (
    <input
      type="checkbox"
      ref={(element) => {
        if (element) element.indeterminate = indeterminate
      }}
      className={cn('size-4 cursor-pointer rounded border-border accent-brand-600', className)}
      {...rest}
    />
  )
}

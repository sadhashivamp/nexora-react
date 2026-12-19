import { useId, useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Read-only: <StarRating value={4.3} />  (partial stars are shown by clipping a filled star)
 * Interactive: <StarRating value={rating} onChange={setRating} />  (keyboard: arrows, Home, End)
 */
export default function StarRating({
  value = 0,
  onChange,
  max = 5,
  size = 'md',
  label = 'Rating',
}) {
  const [hovered, setHovered] = useState(null)
  const groupName = useId()
  const sizeClass = size === 'sm' ? 'size-3.5' : 'size-5'

  if (!onChange) {
    return (
      <span
        className="inline-flex items-center gap-0.5"
        role="img"
        aria-label={`${value.toFixed(1)} out of ${max} stars`}
      >
        {Array.from({ length: max }, (_, index) => {
          const fill = Math.max(0, Math.min(1, value - index)) // 0..1 for this star
          return (
            <span key={index} className="relative">
              <Star
                className={cn(sizeClass, 'text-border')}
                fill="currentColor"
                aria-hidden="true"
              />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star
                  className={cn(sizeClass, 'text-amber-400')}
                  fill="currentColor"
                  aria-hidden="true"
                />
              </span>
            </span>
          )
        })}
      </span>
    )
  }

  const shown = hovered ?? value

  // Native radio inputs give keyboard support and screen-reader semantics for free.
  return (
    <fieldset className="inline-flex items-center gap-1" onMouseLeave={() => setHovered(null)}>
      <legend className="sr-only">{label}</legend>
      {Array.from({ length: max }, (_, index) => {
        const starValue = index + 1
        return (
          <label
            key={starValue}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(starValue)}
          >
            <input
              type="radio"
              name={groupName}
              value={starValue}
              checked={value === starValue}
              onChange={() => onChange(starValue)}
              className="peer sr-only"
            />
            <Star
              className={cn(
                sizeClass,
                'rounded-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500',
                starValue <= shown ? 'text-amber-400' : 'text-border',
              )}
              fill="currentColor"
              aria-hidden="true"
            />
            <span className="sr-only">
              {starValue} {starValue === 1 ? 'star' : 'stars'}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export default function ImageCarousel({ images, alt }) {
  const [index, setIndex] = useState(0)
  const count = images.length

  if (count === 0) {
    return <div className="aspect-square rounded-xl border border-border bg-background" />
  }

  // Modulo wraps around: next on the last image goes back to the first.
  const go = (next) => setIndex((next + count) % count)

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') go(index + 1)
    if (event.key === 'ArrowLeft') go(index - 1)
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`${alt} images`}
      className="flex flex-col gap-3"
    >
      <div
        className="relative aspect-square overflow-hidden rounded-xl border border-border bg-background focus-visible:outline-2 focus-visible:outline-brand-500"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <img
          src={images[index]}
          alt={`${alt}, image ${index + 1} of ${count}`}
          className="size-full object-contain"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
              className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full bg-surface/90 p-2 shadow hover:bg-surface"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next image"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-surface/90 p-2 shadow hover:bg-surface"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            {/* Announce slide changes politely to screen readers */}
            <p aria-live="polite" className="sr-only">
              Image {index + 1} of {count}
            </p>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, thumbIndex) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(thumbIndex)}
              aria-label={`Show image ${thumbIndex + 1}`}
              aria-current={thumbIndex === index ? 'true' : undefined}
              className={cn(
                'size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-background',
                thumbIndex === index
                  ? 'border-brand-600'
                  : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img src={src} alt="" loading="lazy" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

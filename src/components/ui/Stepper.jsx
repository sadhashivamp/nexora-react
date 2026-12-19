import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

// Progress indicator for multi-step flows: numbered steps plus a progress bar.
export default function Stepper({ steps, currentStep }) {
  const percent = steps.length > 1 ? (currentStep / (steps.length - 1)) * 100 : 100

  return (
    <div>
      <ol className="flex justify-between gap-2">
        {steps.map((label, index) => {
          const isDone = index < currentStep
          const isCurrent = index === currentStep
          return (
            <li
              key={label}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex items-center gap-2 text-sm"
            >
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold',
                  isDone && 'bg-brand-600 text-white',
                  isCurrent && 'border-2 border-brand-600 text-brand-600 dark:text-brand-500',
                  !isDone && !isCurrent && 'border border-border text-muted',
                )}
              >
                {isDone ? <Check className="size-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span className={cn('hidden sm:inline', isCurrent ? 'font-medium' : 'text-muted')}>
                {label}
              </span>
            </li>
          )
        })}
      </ol>
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

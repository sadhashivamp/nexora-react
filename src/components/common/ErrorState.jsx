import { RotateCw, TriangleAlert } from 'lucide-react'
import Button from '@/components/ui/Button'

export default function ErrorState({ title = 'Something went wrong', error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-16 text-center">
      <TriangleAlert className="size-10 text-red-600 dark:text-red-400" aria-hidden="true" />
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{error?.message ?? 'Please try again.'}</p>
      {onRetry && (
        <Button
          variant="secondary"
          className="mt-6"
          onClick={onRetry}
          leftIcon={<RotateCw className="size-4" aria-hidden="true" />}
        >
          Try again
        </Button>
      )}
    </div>
  )
}

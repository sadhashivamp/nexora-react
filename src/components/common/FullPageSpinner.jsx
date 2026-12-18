import Spinner from '@/components/ui/Spinner'

export default function FullPageSpinner({ label = 'Loading' }) {
  return (
    <div className="grid min-h-screen place-items-center text-brand-600">
      <Spinner size="lg" label={label} />
    </div>
  )
}

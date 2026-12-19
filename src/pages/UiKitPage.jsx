import { useState } from 'react'
import { Plus } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Spinner from '@/components/ui/Spinner'
import Modal from '@/components/ui/Modal'
import PageHeader from '@/components/common/PageHeader'
import Can from '@/features/auth/Can'
import { useToast } from '@/components/ui/toast/useToast'

// Developer reference page: every UI primitive in one place.
export default function UiKitPage() {
  const [isSaving, setIsSaving] = useState(false)
  const [email, setEmail] = useState('')
  const emailError = email && !email.includes('@') ? 'Enter a valid email address' : undefined

  const toast = useToast()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  function handleDelete() {
    setIsDeleting(true)
    // Simulated API call. Real API integration comes in Phase 3.
    setTimeout(() => {
      setIsDeleting(false)
      setIsDeleteOpen(false)
      toast.success('Customer "Priya Sharma" was deleted')
    }, 1000)
  }

  function handleSave() {
    setIsSaving(true)
    setTimeout(() => setIsSaving(false), 1500)
  }

  return (
    <div className="max-w-3xl">
      <title>UI kit · NEXORA</title>
      <PageHeader title="UI kit" description="Reusable primitives for every screen." />

      <div className="mt-8 grid gap-6">
        <Card>
          <Card.Header>
            <Card.Title>Buttons</Card.Title>
            <Card.Description>Variants, sizes, icons and loading state.</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
            <Button size="sm" leftIcon={<Plus className="size-4" aria-hidden="true" />}>
              Add customer
            </Button>
            <Button size="lg" isLoading={isSaving} onClick={handleSave}>
              {isSaving ? 'Saving…' : 'Save'}
            </Button>
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>Inputs</Card.Title>
            <Card.Description>
              Label, hint and error are linked for screen readers.
            </Card.Description>
          </Card.Header>
          <Card.Content className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" placeholder="Priya Sharma" hint="As shown on the invoice" />
            <Input
              label="Email"
              type="email"
              placeholder="priya@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={emailError}
            />
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>Modal and toasts</Card.Title>
            <Card.Description>
              Portal, focus trap, Esc to close, and context-based toasts.
            </Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-wrap items-center gap-3">
            {/* UI-level permission: only Admin and Manager see an active Delete button */}
            <Can
              permission="customers:delete"
              fallback={
                <Button variant="danger" disabled title="Requires the Manager or Admin role">
                  Delete customer
                </Button>
              }
            >
              <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
                Delete customer
              </Button>
            </Can>
            <Button variant="secondary" onClick={() => toast.info('Report export started')}>
              Info toast
            </Button>
            <Button variant="secondary" onClick={() => toast.error('Could not reach the server')}>
              Error toast
            </Button>
          </Card.Content>
        </Card>

        <Card>
          <Card.Header>
            <Card.Title>Badges and spinner</Card.Title>
          </Card.Header>
          <Card.Content className="flex flex-wrap items-center gap-3">
            <Badge>Draft</Badge>
            <Badge variant="brand">Admin</Badge>
            <Badge variant="success">Delivered</Badge>
            <Badge variant="warning">Pending</Badge>
            <Badge variant="danger">Cancelled</Badge>
            <Spinner className="text-brand-600" />
          </Card.Content>
          <Card.Footer>
            <span className="text-sm text-muted">Card.Footer — part of the compound Card.</span>
          </Card.Footer>
        </Card>
      </div>

      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete customer?"
        description="Priya Sharma and all her orders will be removed. This can't be undone."
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
              Delete
            </Button>
          </>
        }
      />
    </div>
  )
}

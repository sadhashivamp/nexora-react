import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useDispatch, useSelector } from 'react-redux'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/toast/useToast'
import { profileUpdated, selectCurrentUser } from '@/features/auth/authSlice'
import { apiClient } from '@/services/apiClient'

const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required'),
  lastName: z.string().trim().min(1, 'Last name is required'),
  email: z.email('Enter a valid email'),
})

export default function ProfileForm() {
  const user = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const toast = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    values: { firstName: user.firstName, lastName: user.lastName, email: user.email }, // stays in sync with Redux
  })

  async function onSubmit(values) {
    try {
      await apiClient.patch(`/users/${user.id}`, values)
      dispatch(profileUpdated(values)) // DummyJSON doesn't save it, so update our copy
      reset(values) // the saved values become the new "clean" state (isDirty = false)
      toast.success('Profile saved (demo API: not saved on the server)')
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <Card>
      <Card.Header>
        <Card.Title as="h2">Profile</Card.Title>
        <Card.Description>How you appear to your team.</Card.Description>
      </Card.Header>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card.Content className="grid gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
          <div className="sm:col-span-2">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
        </Card.Content>
        <Card.Footer className="justify-end">
          <Button variant="secondary" onClick={() => reset()} disabled={!isDirty || isSubmitting}>
            Discard
          </Button>
          <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
            Save changes
          </Button>
        </Card.Footer>
      </form>
    </Card>
  )
}

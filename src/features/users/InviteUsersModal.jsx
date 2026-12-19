import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { useToast } from '@/components/ui/toast/useToast'
import { ROLE_LABELS, ROLES } from '@/features/auth/permissions'
import { EMPTY_INVITE, inviteSchema } from './inviteSchema'
import { useInviteUserMutation } from './usersApi'

export default function InviteUsersModal({ onClose }) {
  const toast = useToast()
  const [inviteUser] = useInviteUserMutation()

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { invites: [{ ...EMPTY_INVITE }] },
    mode: 'onTouched',
  })

  // useFieldArray manages a dynamic list of rows. Each field gets a stable `id`:
  // use it as the React key, NEVER the index, or removing a row shifts the inputs' values.
  const { fields, append, remove } = useFieldArray({ control, name: 'invites' })
  // Watch the roles so the "reason" field appears only for Admin rows.
  const roles = useWatch({ control, name: 'invites' })?.map((invite) => invite.role) ?? []

  async function onSubmit({ invites }) {
    const results = await Promise.allSettled(invites.map((invite) => inviteUser(invite).unwrap()))
    const failed = results.filter((result) => result.status === 'rejected').length
    const sent = invites.length - failed
    if (sent) toast.success(`Sent ${sent} invite${sent === 1 ? '' : 's'} (demo API: not saved)`)
    if (failed) toast.error(`${failed} invite${failed === 1 ? '' : 's'} failed`)
    if (!failed) onClose()
  }

  return (
    <Modal
      isOpen
      onClose={() => !isSubmitting && onClose()}
      title="Invite people"
      description="Each person gets an email with a sign-up link."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form" isLoading={isSubmitting}>
            Send {fields.length} invite{fields.length === 1 ? '' : 's'}
          </Button>
        </>
      }
    >
      <form
        id="invite-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-4"
      >
        {fields.map((field, index) => {
          const rowErrors = errors.invites?.[index]
          return (
            <fieldset key={field.id} className="rounded-lg border border-border p-4">
              <legend className="px-1 text-xs font-medium text-muted">Person {index + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_9rem_auto] sm:items-start">
                <Input
                  label="Name"
                  error={rowErrors?.name?.message}
                  {...register(`invites.${index}.name`)}
                />
                <Input
                  label="Email"
                  type="email"
                  error={rowErrors?.email?.message}
                  {...register(`invites.${index}.email`)}
                />
                <Select label="Role" {...register(`invites.${index}.role`)}>
                  {Object.values(ROLES).map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
                <Button
                  variant="ghost"
                  className="sm:mt-6"
                  onClick={() => remove(index)}
                  disabled={fields.length === 1}
                  aria-label={`Remove person ${index + 1}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </div>
              {roles[index] === ROLES.ADMIN && (
                <div className="mt-3">
                  <Input
                    label="Why does this person need Admin access?"
                    error={rowErrors?.reason?.message}
                    {...register(`invites.${index}.reason`)}
                  />
                </div>
              )}
            </fieldset>
          )
        })}

        {/* List-level errors (e.g. "at least one person") can arrive on .root or directly on the array */}
        {(errors.invites?.root?.message ?? errors.invites?.message) && (
          <p role="alert" className="text-sm text-red-600">
            {errors.invites?.root?.message ?? errors.invites?.message}
          </p>
        )}

        <Button
          variant="secondary"
          onClick={() => append({ ...EMPTY_INVITE })}
          disabled={fields.length >= 10}
          leftIcon={<Plus className="size-4" aria-hidden="true" />}
          className="self-start"
        >
          Add another person
        </Button>
      </form>
    </Modal>
  )
}

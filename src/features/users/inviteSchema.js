import { z } from 'zod'
import { ROLES } from '@/features/auth/permissions'

const inviteRow = z
  .object({
    name: z.string().trim().min(2, 'Enter a name'),
    email: z.email('Enter a valid email'),
    role: z.enum([ROLES.ADMIN, ROLES.MANAGER, ROLES.USER]),
    reason: z.string().trim().optional(),
  })
  // Conditional validation: giving someone the Admin role needs a written reason.
  .superRefine((row, context) => {
    if (row.role === ROLES.ADMIN && (row.reason ?? '').length < 10) {
      context.addIssue({
        code: 'custom',
        path: ['reason'],
        message: 'Admin invites need a reason (at least 10 characters)',
      })
    }
  })

export const inviteSchema = z
  .object({
    invites: z
      .array(inviteRow)
      .min(1, 'Add at least one person')
      .max(10, 'Invite at most 10 people at once'),
  })
  // Cross-row rule: the same email can't be invited twice in one batch.
  .superRefine(({ invites }, context) => {
    const seen = new Map()
    invites.forEach((invite, index) => {
      const email = invite.email.trim().toLowerCase()
      if (!email) return
      if (seen.has(email)) {
        context.addIssue({
          code: 'custom',
          path: ['invites', index, 'email'],
          message: 'This email is already in the list',
        })
      }
      seen.set(email, index)
    })
  })

export const EMPTY_INVITE = { name: '', email: '', role: ROLES.USER, reason: '' }

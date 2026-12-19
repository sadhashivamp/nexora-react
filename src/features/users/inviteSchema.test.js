import { describe, expect, it } from 'vitest'
import { inviteSchema } from './inviteSchema'

const messages = (data) =>
  inviteSchema.safeParse(data).error?.issues.map((issue) => issue.message) ?? []

describe('inviteSchema', () => {
  it('accepts a valid invite', () => {
    expect(
      inviteSchema.safeParse({ invites: [{ name: 'Priya Rao', email: 'p@x.com', role: 'user' }] })
        .success,
    ).toBe(true)
  })

  it('rejects the same email twice, ignoring case', () => {
    const data = {
      invites: [
        { name: 'A B', email: 'a@x.com', role: 'user' },
        { name: 'C D', email: 'A@X.com', role: 'user' },
      ],
    }
    expect(messages(data)).toContain('This email is already in the list')
  })

  it('requires a reason only for Admin invites (conditional validation)', () => {
    expect(
      messages({ invites: [{ name: 'Big Boss', email: 'b@x.com', role: 'admin' }] }),
    ).toContain('Admin invites need a reason (at least 10 characters)')
    expect(
      messages({ invites: [{ name: 'Big Boss', email: 'b@x.com', role: 'manager' }] }),
    ).toEqual([])
  })
})

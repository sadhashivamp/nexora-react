import { describe, expect, it } from 'vitest'
import { hasPermission, normalizeRole } from './permissions'

describe('permissions', () => {
  it('maps DummyJSON roles to NEXORA roles', () => {
    expect(normalizeRole('admin')).toBe('admin')
    expect(normalizeRole('moderator')).toBe('manager')
    expect(normalizeRole(undefined)).toBe('user')
  })

  it.each([
    ['admin', 'users:view', true],
    ['manager', 'users:view', false],
    ['manager', 'customers:delete', true],
    ['user', 'customers:delete', false],
    ['admin', 'unknown:permission', false],
  ])('%s → %s is %s', (role, permission, expected) => {
    expect(hasPermission(role, permission)).toBe(expected)
  })
})

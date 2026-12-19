// Role-based access control for the UI.
// IMPORTANT: this only decides what to SHOW. Anyone can change JavaScript or localStorage,
// so the backend must check permissions on every request and answer 403 when not allowed.

export const ROLES = Object.freeze({ ADMIN: 'admin', MANAGER: 'manager', USER: 'user' })

export const ROLE_LABELS = { admin: 'Admin', manager: 'Manager', user: 'User' }

// DummyJSON uses admin / moderator / user. NEXORA calls the middle role "manager".
export function normalizeRole(rawRole) {
  if (rawRole === 'admin') return ROLES.ADMIN
  if (rawRole === 'moderator' || rawRole === 'manager') return ROLES.MANAGER
  return ROLES.USER
}

// Components ask "can I do X?", never "am I an admin?". Changing who can do what = edit this map.
const PERMISSIONS = {
  'users:view': [ROLES.ADMIN],
  'users:manage': [ROLES.ADMIN],
  'customers:delete': [ROLES.ADMIN, ROLES.MANAGER],
  'products:manage': [ROLES.ADMIN, ROLES.MANAGER],
  'orders:update': [ROLES.ADMIN, ROLES.MANAGER],
}

export function hasPermission(role, permission) {
  return PERMISSIONS[permission]?.includes(role) ?? false
}

import { usePermission } from './usePermission'

// UI-level permission: <Can permission="customers:delete"> <DeleteButton /> </Can>
// Renders `fallback` (default: nothing) when the current user lacks the permission.
export default function Can({ permission, fallback = null, children }) {
  const allowed = usePermission(permission)
  return allowed ? children : fallback
}

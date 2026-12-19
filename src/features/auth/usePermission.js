import { useSelector } from 'react-redux'
import { hasPermission } from './permissions'
import { selectCurrentRole } from './authSlice'

export function usePermission(permission) {
  const role = useSelector(selectCurrentRole)
  return hasPermission(role, permission)
}

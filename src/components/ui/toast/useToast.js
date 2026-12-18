import { useContext } from 'react'
import { ToastContext } from './ToastContext'

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    // Fail loudly in development instead of a confusing "cannot read property of null".
    throw new Error('useToast must be used inside <ToastProvider>')
  }
  return context
}

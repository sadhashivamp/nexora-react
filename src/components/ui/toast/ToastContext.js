import { createContext } from 'react'

// Default null so useToast can detect a missing <ToastProvider>.
export const ToastContext = createContext(null)

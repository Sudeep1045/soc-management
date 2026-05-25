import React, { createContext, useContext } from 'react'
import { useToast } from '../hooks/useToast'
import Toaster from '../components/Toaster'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const { toasts, show, dismiss } = useToast()

  const ctx = {
    success: (msg) => show(msg, 'success'),
    error:   (msg) => show(msg, 'error'),
    warning: (msg) => show(msg, 'warning'),
    info:    (msg) => show(msg, 'info'),
  }

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      <Toaster toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export function useToastCtx() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToastCtx must be used within ToastProvider')
  return ctx
}

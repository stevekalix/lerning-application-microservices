import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { CircleCheck, CircleAlert, X } from 'lucide-react'

type Kind = 'success' | 'error'
const ToastContext = createContext<(text: string, kind?: Kind) => void>(() => undefined)
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{text: string; kind: Kind}>()
  const notify = useCallback((text: string, kind: Kind = 'success') => setToast({ text, kind }), [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), 5000)
    return () => clearTimeout(timer)
  }, [toast])
  return <ToastContext.Provider value={notify}>
    {children}
    {toast && <div className={`toast panel ${toast.kind}`} role={toast.kind === 'error' ? 'alert' : 'status'}>
      {toast.kind === 'success' ? <CircleCheck /> : <CircleAlert />}
      <span>{toast.text}</span>
      <button className="icon-button" aria-label="Dismiss" onClick={() => setToast(undefined)}><X /></button>
    </div>}
  </ToastContext.Provider>
}

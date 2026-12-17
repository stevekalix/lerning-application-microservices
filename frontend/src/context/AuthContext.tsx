import { useEffect, useSyncExternalStore, useState, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { session } from '../services/session'
import { useToast } from './ToastContext'

export const useAuth = () => useSyncExternalStore(session.subscribe, session.getUser)
export function useUser() {
  const user = useAuth()
  if (!user) throw new Error('A session is required')
  return user
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const user = useAuth()
  const notify = useToast()
  useEffect(() => {
    window.addEventListener('storage', session.sync)
    return () => window.removeEventListener('storage', session.sync)
  }, [])
  useEffect(() => {
    if (!user) return
    const timer = setTimeout(() => {
      session.end()
      notify('Session expired. Log in to continue.', 'error')
    }, Math.max(0, user.expiresAt - Date.now()))
    return () => clearTimeout(timer)
  }, [user, notify])
  return <SessionCache key={user?.id ?? 'guest'}>{children}</SessionCache>
}

function SessionCache({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: false, networkMode: 'always' },
      mutations: { networkMode: 'always' } },
  }))
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}
